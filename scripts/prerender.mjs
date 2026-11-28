// Build-time prerendering for the public routes (SEO-001, extended by
// ARCH-001 / SEO-012 / SEO-013 / SEO-014 on 2026-11-28).
//
// Runs after `vite build`. It
//   1. fetches the public contest/hackathon API: the first card-feed page for
//      each listing (hydration seed) and the FULL list catalogue for each type
//      (same endpoint and page size as the browser's calendar catalogue),
//   2. bundles src/entry-server.tsx (SSR build), computes the data-driven
//      routes with buildSiteData() (platform pages, event pages) and renders
//      every route,
//   3. writes dist/<route>/index.html with real content, route metadata and a
//      per-route JSON snapshot that the client hydrates from,
//   4. writes static JSON under dist/data/ for client-side navigation:
//      site-index.json, platforms/<type>/<slug>.json, events/<type>/<id>.json,
//   5. writes dist/sitemap.xml from the RENDERED output: a page is listed only
//      if its head has a canonical and no robots noindex (SEO-004, SEO-012),
//   6. renders the not-found page to dist/404.html (SEO-006). Vercel serves it
//      with HTTP 404 for any path that has no static file.
//
// The build FAILS (non-zero exit) if API data cannot be fetched or a generated
// page breaks an SEO invariant, so a broken page is never published silently.
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");
const SSR_OUT = path.join(ROOT, "dist-ssr");
const SNAPSHOT_ELEMENT_ID = "contesthunt-snapshot";
const FETCH_TIMEOUT_MS = 90_000; // The API host cold-starts slowly.
const FEED_LIMIT = 20;
const CATALOGUE_PAGE_SIZE = 1000; // Backend maximum, as used by the browser catalogue.
const CATALOGUE_MAX_PAGES = 50;

// Static routes. Metadata comes from src/lib/seoPages.ts. Data-driven routes
// (platform and event pages) are added from buildSiteData() at build time.
export const STATIC_ROUTES = ["/", "/contests", "/hackathons", "/bug-bounties", "/about", "/privacy"];
const SITE_ORIGIN = "https://contesthunt.in";
// Not a real route: any path the router does not know renders the not-found page.
// Rendering this URL produces dist/404.html. It is never listed in the sitemap.
const NOT_FOUND_URL = "/404";

export class PrerenderError extends Error {}

function fail(message) {
  throw new PrerenderError(message);
}

async function readApiUrls() {
  const { loadEnv } = await import("vite");
  const env = { ...loadEnv("production", ROOT, "VITE_"), ...process.env };
  const contests = env.VITE_CONTESTS_API_URL;
  const hackathons = env.VITE_HACKATHONS_API_URL;
  if (!contests || !hackathons) {
    fail(
      "VITE_CONTESTS_API_URL and VITE_HACKATHONS_API_URL must be set at build time " +
        "(.env locally, Project Settings -> Environment Variables on Vercel).",
    );
  }
  return { contests, hackathons };
}

async function fetchPayload(label, baseUrl, params, { requireData }) {
  const url = new URL(baseUrl);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }

  let response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });
  } catch (error) {
    fail(
      `Could not reach the ${label} API (${url.origin}${url.pathname}): ${error.message}. ` +
        "Prerendering needs live data; re-run the build once the API is reachable.",
    );
  }
  if (!response.ok) {
    fail(`The ${label} API answered HTTP ${response.status} for ${url.pathname}${url.search}.`);
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    fail(`The ${label} API returned a non-JSON response.`);
  }
  if (!payload || payload.success !== true || !Array.isArray(payload.data)) {
    fail(`The ${label} API returned an unexpected payload (success !== true or data is not an array).`);
  }
  if (requireData && payload.data.length === 0) {
    fail(
      `The ${label} API returned zero records. Refusing to publish an empty listing page; ` +
        "check the API before deploying.",
    );
  }
  return payload;
}

/** Every record of one list endpoint (no status/platform filter). */
async function fetchCatalogue(label, baseUrl) {
  const rows = [];
  let skip = 0;
  for (let page = 0; page < CATALOGUE_MAX_PAGES; page += 1) {
    const payload = await fetchPayload(label, baseUrl, { skip, limit: CATALOGUE_PAGE_SIZE }, { requireData: page === 0 });
    rows.push(...payload.data);
    const hasMore = payload.pagination?.has_more === true;
    if (!hasMore || payload.data.length === 0) return rows;
    skip += payload.data.length;
  }
  fail(`The ${label} catalogue did not finish within ${CATALOGUE_MAX_PAGES} pages.`);
}

export async function fetchBuildData(urls) {
  const feed = { skip: 0, limit: FEED_LIMIT, status_filter: "upcoming" };
  const [contestsFeed, hackathonsFeed, contests, hackathons] = await Promise.all([
    fetchPayload("contests", urls.contests, feed, { requireData: true }),
    fetchPayload("hackathons", urls.hackathons, feed, { requireData: true }),
    fetchCatalogue("contests", urls.contests),
    fetchCatalogue("hackathons", urls.hackathons),
  ]);
  return {
    feeds: { "contests-feed": contestsFeed, "hackathons-feed": hackathonsFeed },
    catalogues: { contests, hackathons },
  };
}

async function buildServerBundle() {
  const { build } = await import("vite");
  await rm(SSR_OUT, { recursive: true, force: true });
  await build({
    configFile: path.join(ROOT, "vite.config.ts"),
    mode: "production",
    logLevel: "warn",
    build: {
      ssr: path.join(ROOT, "src/entry-server.tsx"),
      outDir: SSR_OUT,
      emptyOutDir: true,
      copyPublicDir: false,
      minify: false,
    },
    ssr: { noExternal: true },
  });
  const entry = path.join(SSR_OUT, "entry-server.js");
  if (!existsSync(entry)) fail("SSR bundle was not produced (expected dist-ssr/entry-server.js).");
  return import(pathToFileURL(entry).href);
}

// react-helmet-async (React 19 mode) renders <title>/<meta>/<link> inline in the
// markup. Move them into <head> so crawlers see standard head metadata.
function extractHeadTags(markup) {
  const tags = [];
  const body = markup.replace(
    /<title>[\s\S]*?<\/title>|<meta\b[^>]*>|<link\b[^>]*\brel="canonical"[^>]*>/g,
    (tag) => {
      tags.push(tag);
      return "";
    },
  );
  return { head: tags.join("\n    "), body, tags };
}

const absolute = (route) => (route === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${route}`);

// No <lastmod>: there is no reliable per-route modification date (page content is
// a build-time API snapshot), and an invented date would be misleading.
export function buildSitemap(routes) {
  const locs = routes.map(absolute);
  if (new Set(locs).size !== locs.length) fail("Duplicate URLs in sitemap route list.");
  for (const loc of locs) {
    const { protocol, host, search, hash, pathname } = new URL(loc);
    if (protocol !== "https:" || host !== "contesthunt.in" || search || hash || pathname !== pathname.toLowerCase()) {
      fail(`Sitemap URL is not a canonical lowercase https://contesthunt.in URL: ${loc}`);
    }
  }
  const entries = locs.map((loc) => `  <url>\n    <loc>${loc}</loc>\n  </url>`).join("\n");
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
  );
}

function escapeJsonForHtml(json) {
  return json.replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

/**
 * Builds one HTML document and checks its SEO invariants. Returns the HTML and
 * what the page declares about itself (indexable, canonical, title).
 */
export function buildPage(shell, route, markup, snapshot, { notFound = false } = {}) {
  const { head, body, tags } = extractHeadTags(markup);
  const titles = tags.filter((t) => t.startsWith("<title"));
  if (titles.length !== 1) fail(`Expected exactly one <title> for ${route}, found ${titles.length}.`);
  const canonicals = tags.filter((t) => /rel="canonical"/.test(t));
  const noindex = tags.some((t) => /<meta name="robots" content="noindex/.test(t));
  const h1Count = (body.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) fail(`Expected exactly one <h1> for ${route}, found ${h1Count}.`);

  if (notFound) {
    // The 404 page must never look like a valid page to search engines.
    if (canonicals.length) fail("The not-found page must not have a canonical URL.");
    if (!noindex) fail("The not-found page must be noindex.");
  } else if (noindex) {
    // SEO-012: noindex pages must not send a conflicting canonical signal.
    if (canonicals.length) fail(`${route} is noindex but also has a canonical URL.`);
  } else {
    const expected = `<link rel="canonical" href="${absolute(route)}"/>`;
    if (canonicals.length !== 1 || canonicals[0].replace(/\s*\/?>$/, "/>") !== expected) {
      fail(`Canonical URL for ${route} must be exactly ${absolute(route)} (found ${canonicals.join(" ") || "none"}).`);
    }
  }
  if (!shell.includes('<div id="root"></div>')) {
    fail("dist/index.html does not contain the expected empty <div id=\"root\"></div>.");
  }

  const snapshotTag =
    `<script type="application/json" id="${SNAPSHOT_ELEMENT_ID}">` +
    `${escapeJsonForHtml(JSON.stringify(snapshot))}</script>`;

  const html = shell
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace("</head>", `    ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>\n    ${snapshotTag}`);

  const title = titles[0].replace(/<\/?title>/g, "");
  return { html, indexable: !notFound && !noindex, title };
}

/**
 * Plans every page: route, per-route snapshot (only the data that route
 * needs), and the static JSON files for client-side navigation.
 */
export function planSite(siteData, feeds) {
  const index = siteData.index;
  const pages = [
    { route: "/", snapshot: {} },
    { route: "/contests", snapshot: { "contests-feed": feeds["contests-feed"], "site-index": index } },
    { route: "/hackathons", snapshot: { "hackathons-feed": feeds["hackathons-feed"], "site-index": index } },
    { route: "/bug-bounties", snapshot: {} },
    { route: "/about", snapshot: {} },
    { route: "/privacy", snapshot: {} },
  ];
  const json = [{ file: "data/site-index.json", value: index }];

  for (const platform of siteData.platforms) {
    pages.push({ route: platform.path, snapshot: { "route-data": platform } });
    json.push({ file: `data/platforms/${platform.type}/${platform.slug}.json`, value: platform });
  }
  for (const page of siteData.events) {
    pages.push({ route: page.path, snapshot: { "route-data": page } });
    json.push({ file: `data/events/${page.event.type}/${page.event.id}.json`, value: page });
  }

  for (const { route } of pages) {
    if (route !== route.toLowerCase() || /\/$/.test(route.slice(1)) || /[^a-z0-9/-]/.test(route)) {
      fail(`Generated route is not a lowercase, normalised path: ${route}`);
    }
  }
  const routes = pages.map((p) => p.route);
  if (new Set(routes).size !== routes.length) fail("Two generated pages share one URL.");
  return { pages, json };
}

const targetFor = (outDir, route) =>
  route === "/" ? path.join(outDir, "index.html") : path.join(outDir, route.slice(1), "index.html");

/**
 * Renders and writes the whole site into `outDir` (which already contains the
 * client build's index.html shell). Shared by the real build and local checks.
 */
export async function generateSite({ render, buildSiteData, outDir, feeds, catalogues, nowSeconds, log = console.log }) {
  const shell = await readFile(path.join(outDir, "index.html"), "utf8");
  // Pristine, empty SPA shell, kept as a build artifact (not a fallback).
  await writeFile(path.join(outDir, "_shell.html"), shell);

  const siteData = buildSiteData(catalogues, nowSeconds);
  const { pages, json } = planSite(siteData, feeds);

  const indexable = [];
  const titles = new Map();
  let noindexCount = 0;
  for (const page of pages) {
    const markup = render(page.route, page.snapshot);
    const built = buildPage(shell, page.route, markup, page.snapshot);
    const target = targetFor(outDir, page.route);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, built.html);
    if (built.indexable) {
      if (titles.has(built.title)) fail(`Duplicate <title> on indexable pages ${titles.get(built.title)} and ${page.route}.`);
      titles.set(built.title, page.route);
      indexable.push(page.route);
    } else {
      noindexCount += 1;
    }
  }

  for (const file of json) {
    const target = path.join(outDir, file.file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, JSON.stringify(file.value));
  }

  const notFoundSnapshot = { "not-found": true };
  const notFound = buildPage(shell, NOT_FOUND_URL, render(NOT_FOUND_URL, notFoundSnapshot), notFoundSnapshot, {
    notFound: true,
  });
  await writeFile(path.join(outDir, "404.html"), notFound.html);

  await writeFile(path.join(outDir, "sitemap.xml"), buildSitemap(indexable));

  const report = {
    pages: pages.length,
    indexable: indexable.length,
    noindex: noindexCount,
    platformPages: siteData.platforms.map((p) => `${p.path} (${p.events.length} current, ${p.indexable ? "indexed" : "noindex"})`),
    eventPages: siteData.events.length,
    eventPagesIndexable: siteData.events.filter((e) => e.indexable).length,
    jsonFiles: json.length,
    sitemapUrls: indexable,
  };
  log(
    `[prerender] ${report.pages} pages (${report.indexable} indexable, ${report.noindex} noindex), ` +
      `${report.eventPages} event pages (${report.eventPagesIndexable} indexable), ${report.jsonFiles} JSON files, 404.html, sitemap.xml (${indexable.length} URLs)`,
  );
  for (const line of report.platformPages) log(`[prerender]   platform ${line}`);
  return report;
}

async function main() {
  if (!existsSync(path.join(DIST, "index.html"))) {
    fail("dist/index.html not found. Run `vite build` before prerendering.");
  }

  const urls = await readApiUrls();
  console.log("[prerender] Fetching contest and hackathon data…");
  const { feeds, catalogues } = await fetchBuildData(urls);
  console.log(
    `[prerender] Catalogues: ${catalogues.contests.length} contest and ${catalogues.hackathons.length} hackathon records.`,
  );

  console.log("[prerender] Building server bundle…");
  const { render, buildSiteData } = await buildServerBundle();

  await generateSite({
    render,
    buildSiteData,
    outDir: DIST,
    feeds,
    catalogues,
    nowSeconds: Math.floor(Date.now() / 1000),
  });

  await rm(SSR_OUT, { recursive: true, force: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`\n[prerender] ERROR: ${error instanceof PrerenderError ? error.message : error?.stack || error}\n`);
    process.exit(1);
  });
}
