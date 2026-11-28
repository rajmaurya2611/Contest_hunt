# ContestHunt — SEO Audit

**Site:** https://contesthunt.in/
**Scope:** Frontend repository `Contest_hunt-main` (audit only; no application code changed)
**Audit date:** November 2026
**Method:** Static inspection of the full repository export, plus checks against public Google Search Central documentation. The live site couldn't be fetched (see §13).

### Evidence legend

| Tag | Meaning |
|---|---|
| **[Verified]** | Seen directly in the repository source or config |
| **[Partially verified]** | Logic seen, but part of the file was flattened in the export (mostly JSX/HTML markup), so exact output is inferred |
| **[Hypothesis]** | Likely, but needs confirmation with live tools (URL Inspection, Lighthouse, server logs, Search Console) |
| **[Recommendation]** | Proposed change, not a finding |

---

## 1. Executive summary

ContestHunt is a **client-side-rendered (CSR) Vite + React 19 single-page app with 4 routes**. It tries to rank for high-competition, data-driven queries, but the architecture works against it. Three structural facts drive most of the problems:

1. **Only 4 indexable URLs exist** (`/`, `/contests`, `/hackathons`, `/bug-bounties`). No contest, hackathon, or platform has its own URL. Event details open in a modal, and every event links out to the source platform. Organic visibility is capped at roughly four keyword targets, so the site can't rank for long-tail or platform-specific searches at all.
2. **All meaningful content arrives after JavaScript runs and a cross-origin API call returns.** The served HTML is an app shell. Google can render JavaScript, but rendering is a separate, delayed step with failure modes (API errors, timeouts, cold starts). Many non-Google crawlers, including most AI crawlers and every social link-preview bot, don't render JavaScript at all.
3. **Per-route metadata is injected client-side** with `react-helmet-async`. Non-rendering crawlers and social scrapers see the same `index.html` head for every URL. Every unknown URL returns HTTP 200 with an empty page (soft 404).

**Overall readiness: low (roughly 3/10).** The basics are in place: robots.txt, a sitemap, a canonical-tag intent, per-route titles, analytics, and an actively maintained data API. What's missing is crawlable HTML, indexable URL depth, and textual content. Polishing metadata on the current architecture won't produce meaningful organic growth.

**Realistic ceiling.** Head terms such as "upcoming hackathons" and "hackathons in India" are dominated by the platforms themselves (Unstop, Devfolio, Devpost, MLH, HackerEarth), which are the original sources of the data ContestHunt aggregates. Competitive-programming calendars such as clist.by and competitiveprogramming.info already exist ([competitiveprogramming.info](https://competitiveprogramming.info/calendar), [ContestClocker](https://contestclocker.com/upcoming-coding-contests)). The more realistic wins are:

- platform-specific and long-tail contest schedule queries
- calendar subscription intent
- India-relevant hackathon discovery, where location data supports it
- brand and app queries

No page ranking is promised or implied.

---

## 2. Current architecture assessment

| Area | Finding | Evidence | Status |
|---|---|---|---|
| Framework / build | Vite 7 + React 19 + TypeScript. Default `vite.config.ts` with only `@vitejs/plugin-react` | `package.json`, `vite.config.ts` | [Verified] |
| Not Next.js / CRA | No Next.js, Remix, or SSR framework | `package.json` | [Verified] |
| Routing | `react-router-dom` v7 in declarative library mode (`BrowserRouter`, `<Routes>`). 4 routes, **no catch-all (`*`) route** | `src/App.tsx` | [Verified] |
| Rendering | Pure CSR: `createRoot(...).render(<App/>)`. No SSR, SSG, prerender plugin, or `hydrateRoot` | `src/main.tsx`, `package.json` | [Verified] |
| Metadata | `<SEO/>` component with `react-helmet-async`. A static map of 4 paths sets title and description. Canonical is built from `https://contesthunt.in` + path with the trailing slash stripped. Returns `null` for unknown paths | `src/components/SEO.tsx` | [Partially verified]: the JSX body was flattened in the export, so the exact tags emitted (OG, Twitter, robots) couldn't be confirmed |
| Static head | `index.html` title is "ContestHunt \| Coding Contests, Hackathons & Bug Bounties" | `index.html` | [Partially verified]: the rest of `<head>` (description, OG, fonts, JSON-LD) was flattened in the export |
| Data loading | Browser `fetch` to two external REST endpoints (contests, hackathons) configured with `VITE_*` env vars. Pagination is `skip`/`limit` with `status_filter`, `platform_id`, and `q` | `components/Contests/contests.tsx`, `components/Hackathons/hackathons.tsx`, homepage previews | [Verified] |
| Request pattern on `/contests` and `/hackathons` | Two independent pipelines: (a) the card feed, 20 items per page; (b) a **complete catalogue** loop with `limit=1000` until `has_more=false`, used for the calendar and counts | same files | [Verified] |
| Event URLs | **None.** Cards link out to `contest.url` (the platform). Calendar pills open `ContestDetailsModal` with no URL change | same files | [Verified] |
| Hosting | Vercel (`@vercel/analytics`, `vercel.json` rewrite `/(.*)` → `/`) | `vercel.json`, `App.tsx` | [Verified] |
| SEO dependencies | `react-helmet-async` only. No sitemap generator, prerenderer, or schema library | `package.json` | [Verified] |
| Docs conventions | `README.md` is the unmodified Vite template, and no `docs/` folder exists. `docs/seo/` is therefore a new convention | `README.md` | [Verified] |

**Rendering lifecycle today:** Request → Vercel serves the same `index.html` shell (HTTP 200) for any path → JS bundle downloads → React mounts → Helmet swaps title, description, and canonical → components fetch the API → skeletons → cards and calendar render. A crawler that doesn't execute JS sees only the shell. Google sees content only if rendering succeeds and the API responds in time. [Verified logic, Hypothesis for timing]

---

## 3. Crawlability and indexability

| # | Item | Finding | Status |
|---|---|---|---|
| A1 | robots.txt | `Allow: /` for `*`, Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, GPTBot, ClaudeBot, and PerplexityBot. References the sitemap. No accidental blocking | [Verified] ✅ |
| A2 | XML sitemap | Static `public/sitemap.xml` with 4 URLs, maintained by hand. Includes `/bug-bounties`, which is an empty-state page (see C7). Whether `<lastmod>` is present couldn't be confirmed (markup flattened) | [Verified]/[Partially verified] |
| A3 | Sitemap index | Not needed at 4 URLs. Will be needed once detail pages exist | [Recommendation] |
| A4 | Canonicals | Set client-side only, after JS. Absent for unknown routes. Self-referencing on the 4 known routes | [Partially verified] |
| A5 | Meta robots | No `noindex` logic found anywhere. Error and empty states are indexable | [Verified] |
| A6 | URL structure | Clean and lowercase (`/contests`, `/hackathons`, `/bug-bounties`), but only one level deep | [Verified] |
| A7 | Redirects | `vercel.json` has a rewrite, not redirects. No www↔apex or http→https rules in the repo (they may be configured in the Vercel dashboard) | [Verified]/[Hypothesis] |
| A8 | Broken routes / soft 404 | **Any path (for example `/contest/xyz`) returns HTTP 200 + shell.** App.tsx has no matching route and no `*` route, so the page renders nothing (no header or footer, because those live inside page components), and SEO.tsx returns null. This is a textbook soft 404 | [Verified logic] ❌ |
| A9 | Duplicate URLs | `/contests` and `/contests/` both resolve to 200. Canonical normalises to no trailing slash, which mitigates this, but only after JS | [Verified logic] |
| A10 | Trailing slash | No `trailingSlash` setting in `vercel.json` | [Verified] |
| A11 | Query params | Filters, search, and status live in React state, not the URL. **Good:** no index bloat. **Bad:** no crawlable platform or status views | [Verified] |
| A12 | Pagination | Infinite scroll plus a "Load more" `<button>`. There are no paginated URLs, so crawlers only see the first API page of 20 (if they render) | [Verified] |
| A13 | Crawl budget | Not a concern at 4 URLs. It becomes one with detail pages (see Programmatic SEO) | — |
| A14 | Orphans | None (only 4 pages). The header nav uses `<Link>`, which renders `<a href>` and is crawlable | [Verified] |
| A15 | Internal linking | Header links to 4 routes. The footer has only a copyright line. Homepage "See All" link markup was flattened in the export (it targets `/contests` and `/hackathons`), so whether it's an `<a>` couldn't be confirmed. No contextual links, platform links, or breadcrumbs | [Verified]/[Partially verified] |
| A16 | JS dependency | All headings, body copy, and event lists require JS **and** a successful external API call | [Verified] ❌ |

---

## 4. Rendering and architecture

| # | Finding | Impact | Status |
|---|---|---|---|
| B1 | **CSR-only.** The initial HTML has no event content, H1, or description copy (beyond whatever is in `index.html`) | High. Content discovery depends on Google's render queue; non-JS crawlers see nothing ([Google: JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)) | [Verified] |
| B2 | **Metadata is client-side.** Social scrapers and non-rendering bots get identical head tags for all routes | High for sharing: the in-app "Share" button shares `window.location.href`, so previews show homepage metadata | [Verified logic] |
| B3 | **API-dependent render.** If the API errors or is slow during Google's render, the page renders skeletons or an error string (for example "Failed to fetch contests", or "VITE_CONTESTS_API_URL is not defined" if mis-deployed) with HTTP 200 | High risk of indexing empty or error states | [Verified logic]/[Hypothesis on frequency] |
| B4 | **Complete-catalogue fetch** (`limit=1000` loop) runs on every visit alongside the feed. It's heavier for Google's renderer and users, and the calendar shows a skeleton until it finishes | Medium | [Verified] |
| B5 | Relative times ("in 2d 3h", "5h left") are computed at render time | If prerendered or SSR'd, these go stale and cause hydration mismatches. Render absolute times (with explicit IST/UTC) in HTML and relative times on the client only | [Recommendation] |
| B6 | Timezone: `toLocaleString("en-IN")` uses the viewer's local timezone | For server-rendered HTML, the timezone must be explicit (for example IST with a UTC offset) | [Recommendation] |
| B7 | HTTP status codes | No 404/410 anywhere (see A8). Expired events can't get 410 because they have no URLs | [Verified] |
| B8 | Loading and empty states | Skeletons and "No contests found" have no `noindex` fallback | [Verified] |

**Recommended rendering strategy (practical, preserves the stack):**

- **Don't migrate to Next.js** just for SEO. The app is already on React Router v7, which offers a "framework mode" on Vite with SSR and build-time `prerender` support. Moving from library mode (`BrowserRouter`) to framework mode stays in the same router and build tool and keeps all components. This is the lowest-cost path to server HTML. [Recommendation]
- **Stage 1, quick win (no data in HTML yet):** prerender the 4 existing routes at build time with route-specific `<title>`, description, canonical, OG/Twitter tags, H1, an intro paragraph, and crawlable links. Add a real 404 route and status. Even without event data, this fixes social previews, soft 404s, and metadata for non-JS crawlers.
- **Stage 2, data in HTML:** serve list pages and new detail pages with SSR (or scheduled prerender) and CDN caching (`s-maxage` + `stale-while-revalidate`). Contest data changes on an hourly-to-daily cadence, so a cache window of minutes to an hour is acceptable. Pure SSG would need scheduled rebuilds (for example a cron-triggered deploy hook). That's workable but more brittle than cached SSR.
- **Hydrate interactivity** (filters, calendar, share, infinite scroll) on top of server HTML exactly as today.
- Avoid "dynamic rendering" (bot-only HTML). Google describes it as a workaround, not a long-term solution ([seomatic summary of Google guidance](https://seomatic.ai/resources/javascript-seo-checklist)).

---

## 5. On-page SEO findings

| # | Page | Finding | Status |
|---|---|---|---|
| C1 | All | **No `<h1>` found in source.** The homepage hero headline ("Never miss a Coding Contest again") is an `h2`. Section titles ("Coding Contests", "Platforms Covered", "Our Impact", "Bug Bounties", "Want to tell us something?") are `h3`. On `/contests` and `/hackathons` the first heading is an `h3` ("Upcoming Contests"/"Upcoming Hackathons"). On `/bug-bounties` the heading is commented out, so the page has no heading | [Partially verified] (heading tags were visible in most flattened JSX) |
| C2 | All | **Titles** exist for the 4 routes (good) but only take effect after JS. `/hackathons` ("Upcoming Hackathons \| ContestHunt") doesn't mention India or online, so it misses intent modifiers | [Verified] |
| C3 | All | **Descriptions** are generic. `/contests` names only LeetCode, CodeChef, and AtCoder, and omits Codeforces (a target keyword) | [Verified] |
| C4 | `/contests`, `/hackathons` | **Thin crawlable text.** Pages are pure UI: search box, dropdowns, calendar, and cards. There's no explanatory copy, FAQ, platform explanation, or methodology ("updated every X hours") | [Verified] |
| C5 | Home | Hero uses a typewriter animation for the key phrase (platform names). The text shown via JS animation is fragmentary in the DOM at any moment | [Verified]/[Hypothesis on crawler view] |
| C6 | Home | **Stats section has hard-coded, unsubstantiated claims:** "25+ Platform covered" (the Platforms marquee lists 17), "300+ Active Coders", "1000+ Contests Tracked Daily", "10K+ Daily Reminders Sent". Comments in the contests code reference a dataset of about 31 records, which conflicts with "1000+ daily". This is a trust/E-E-A-T and accuracy risk | [Verified] ❌ |
| C7 | `/bug-bounties` | **Empty-state page:** "No bug bounties available right now". Indexable and in the sitemap, so it's thin content and a poor match for "bug bounty programs" intent | [Verified] ❌ |
| C8 | All | Image alt text: platform logos use the platform label, and banners use the event name (good). Decorative Rive/Lottie canvases have no text alternatives, which is acceptable for decoration | [Verified] ✅ |
| C9 | All | Anchor text: header nav uses descriptive labels. Card actions are icon-only links with `aria-label` ("Visit contest"), pointing externally | [Verified] |
| C10 | All | Breadcrumbs: none, and none needed at 1 level. Required once detail pages exist | [Verified] |
| C11 | All | Semantic HTML: `<section>`, `<article>`, `<main>`, and `<aside>` are used on list pages (good). Both `/contests` and `/hackathons` use `id="contests"` on the section (minor). The calendar is a `div` grid, not a `<table>`/`<time>` | [Verified] |
| C12 | All | `<time datetime>` isn't used for event dates. It's useful machine-readable markup | [Verified] |
| C13 | All | Open Graph / Twitter: can't confirm the tags emitted (flattened). Even if present, they're client-side only (B2). The only brand image in `public/` is `contesthunt.png` (512×512 square). No 1200×630 OG image | [Partially verified] |
| C14 | Site | No About, Privacy, or Terms page in the routes. An Android app on Google Play typically requires a privacy policy URL (it may be hosted elsewhere). These pages support trust and Organization information | [Verified]/[Hypothesis] |
| C15 | Duplicate content | Homepage preview sections duplicate the top 5 items of `/contests` and `/hackathons`. That's acceptable; it isn't a duplicate-page issue | [Verified] |

---

## 6. Structured data assessment

**Current:** No JSON-LD or microdata found in `src/`. `index.html` `<head>` couldn't be fully read. [Verified for src / Partially verified for index.html]

| Schema | Appropriate? | Notes |
|---|---|---|
| `Organization` | ✅ Yes (sitewide, server HTML) | name, url, logo (`/contesthunt.png`), `sameAs` (Google Play listing, any socials), contact email. Only include facts that are publicly true |
| `WebSite` | ✅ Yes (home only) | name, url. Don't add `SearchAction` unless a crawlable search-results URL exists (today search is client state) |
| `WebPage` / `CollectionPage` | ✅ For list pages | `CollectionPage` for `/contests`, `/hackathons`, and future platform pages |
| `ItemList` | ✅ For list pages, once items are in server HTML | `ListItem` → URL of the ContestHunt **detail page** (not the external platform). Summary-page ItemLists aren't an Event rich-result mechanism. Treat them as machine-readability only |
| `BreadcrumbList` | ✅ Once detail and platform pages exist | |
| `Event` | ⚠️ Conditional | Valid schema.org markup for detail pages (name, startDate, endDate, `eventAttendanceMode`, `eventStatus`, location, organizer = platform, url). **Rich-result eligibility is doubtful for online contests:** third-party 2026 analyses report Google removed online-event guidance in 2025 and now expects a physical location ([myseoexperts](https://myseoexperts.com/event-schema/), [Ambeltek](https://ambeltek.com/blog/event-schema/)). Confirm against the current [Google Event documentation](https://developers.google.com/search/docs/appearance/structured-data/event) before relying on it. Offline hackathons with a real venue and address are the only realistic rich-result candidates. Each event needs its own page and up-to-date dates ([Google general SD guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies)) |
| `FAQPage` | ❌ Not now | Only if a genuine FAQ section exists on the page. Don't add it for rich-result fishing |
| `MobileApplication` / `SoftwareApplication` | Optional | For the Android app, on the home or an `/app` page. Don't fabricate ratings |

**Rules:** emit JSON-LD in server HTML. Never mark up data that isn't visible on the page. Remove or update `Event` when an event is cancelled or ended (`eventStatus`). Validate with the Rich Results Test and the Schema.org validator.

---

## 7. Performance assessment (code-level; no field data measured)

> No Core Web Vitals scores are claimed. Use PageSpeed Insights and the CrUX report for real numbers.

| # | Finding | Likely affects | Status |
|---|---|---|---|
| E1 | **No route-level code splitting.** `App.tsx` statically imports all 4 pages, so every route ships homepage animations and both list pages | LCP, TBT/INP | [Verified] |
| E2 | **Heavy UI/animation dependencies:** `antd` (used only for `Drawer` and two icons in the header), **two** Rive runtimes (`@rive-app/react-canvas` and `@rive-app/react-webgl2`), `@lottiefiles/dotlottie-react`, and `typewriter-effect` | Bundle size, INP | [Verified] |
| E3 | `@splinetool/react-spline` is a dependency but **no import was found** in `src/` | Install size (tree-shaken if unused; confirm with a bundle analyzer) | [Verified]/[Hypothesis] |
| E4 | Homepage `Squares` canvas runs a **continuous `requestAnimationFrame` loop** (pauses only on tab hidden). Desktop also runs Rive WebGL and pointer tracking. Contest previews add another Rive animation, and the hackathon preview adds Lottie | INP, main-thread, battery | [Verified] |
| E5 | `<img>` elements have **no `width`/`height`** (logos, banners) | CLS | [Verified] |
| E6 | Platform icons are **512×512 PNGs** displayed at 20–48 px | Bytes/LCP | [Verified] |
| E7 | `/icons/default.png` is referenced as a fallback but **doesn't exist** in `public/icons/`, causing a 404 request per unknown platform (handled by `onError`) | Wasted request, console noise | [Verified] |
| E8 | Unused public assets (`frog.riv`, `magic2-cat.riv`, `redigen.riv`, `redigen_2.riv`, `vite.svg`, several homepage PNGs) | Repo hygiene only; not downloaded unless referenced | [Verified] |
| E9 | **API waterfall:** JS → mount → fetch (feed + catalogue) → render. No preconnect hint observed (head flattened) | LCP of content | [Verified]/[Partially verified] |
| E10 | Fonts: Tailwind declares `Rubik`. How it's loaded couldn't be confirmed (head flattened) | Render-blocking risk if a Google Fonts `<link>` is used without `display=swap`/preconnect | [Partially verified] |
| E11 | Caching: no `headers` config in `vercel.json` (Vercel defaults apply to hashed assets) | — | [Verified] |

---

## 8. Content gaps and search intent

The site has **almost no crawlable, unique text.** Its unique value is the aggregated, normalised, timezone-converted schedule plus calendar export. That value only exists inside JS-rendered widgets.

| Intent | Current coverage | Gap |
|---|---|---|
| "upcoming coding contests" / "programming contests" | `/contests` (JS-only list, no H1, no copy) | Server-rendered list, H1, short explainer, platform links |
| "coding contest calendar" | Calendar widget inside `/contests` | Crawlable month view or upcoming list; ICS subscribe feed |
| "codeforces / leetcode / codechef / atcoder upcoming contests" | None (filter is a dropdown button, not a URL) | Platform pages |
| "upcoming hackathons", "hackathons in India", "online hackathons" | `/hackathons` (JS-only). API exposes `mode` and `location` | Mode and location views **only where data supports them** |
| "online hackathons for students", "free hackathons" | None | **API has no eligibility or fee fields.** Don't create these pages until the data exists |
| "bug bounty programs" | Empty page | No data. Don't target yet |
| Event-name queries ("Codeforces Round …", "<hackathon name> dates") | None | Detail pages |
| Brand / app ("ContestHunt app") | Home | Fine; strengthen with Organization and app info |

---

## 9. Programmatic SEO opportunities (summary)

See `PAGE_OPPORTUNITIES.md` for detail.

- **Platform pages** (`/contests/codeforces`, `/hackathons/devfolio`, …). The highest-value programmatic set: finite (about 17 platforms), stable intent, unique per-platform data and copy. Index only when the page has enough unique upcoming data and evergreen copy.
- **Event detail pages** (`/contests/{platform}/{id}-{slug}`, `/hackathons/{id}-{slug}`). They enable long-tail, sharing, and `Event` markup, but are short-lived. They need an explicit expiry policy (index while upcoming or live; after it ends, either keep with "ended" status plus related events for a fixed window, or `noindex` and drop from the sitemap; 410 only if the URL has no residual value).
- **Mode/location hackathon pages** (`/hackathons/online`, `/hackathons/india`, possibly cities) gated on data volume and quality of the `location` field.
- **Avoid:** filter-combination pages (platform × status × month), "this week/today" pages that duplicate `/contests`, `/coding-contests` and `/upcoming-coding-contests` duplicates, tag pages built from sparse `tags`.
- **Machine-readable feeds:** ICS calendar feeds (all, per platform) are genuinely useful to users, linkable, and AI/agent-friendly.

---

## 10. AI search readiness

| Item | Finding | Status |
|---|---|---|
| AI crawler access | robots.txt explicitly allows GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, and PerplexityBot | [Verified] ✅ |
| Content accessible to AI crawlers | **No.** Many AI crawlers fetch raw HTML without executing JS, so they see an empty shell | [Verified architecture]/[Hypothesis per crawler] ❌ |
| Semantic HTML / headings | No H1. List semantics are partially present | [Verified] |
| Machine-readable event info | None in HTML. Data exists only in the external API | [Verified] |
| Entity consistency | Brand "ContestHunt" vs "Contest Hunt" (header splits "Contest" / "Hunt" visually), "Team Miraidyo", Play Store package `com.miraidyo.contesthunt`. No Organization markup tying them together | [Verified] |
| llms.txt | Absent. Low cost to add, but **not a ranking factor** and adoption by AI systems is inconsistent. Treat it as optional | [Verified]/[Recommendation] |
| Discovery endpoints | ICS feeds and an optional public JSON feed would let agents consume the schedule directly | [Recommendation] |

**Distinction:** robots.txt access ≠ crawlable content ≠ AI visibility. Today ContestHunt has only the first.

---

## 11. Security and reliability affecting SEO

| Item | Finding | Status |
|---|---|---|
| HTTPS / canonical host | Canonical hard-codes `https://contesthunt.in`. Host redirects (www → apex) aren't in the repo | [Verified]/[Hypothesis] |
| Status codes | All paths 200 (soft 404). No 5xx handling at the edge (static) | [Verified] |
| API-dependent rendering | Error strings render with 200 | [Verified] |
| Bot restrictions | None in the frontend. **API-side** rate limits, CORS, or bot filtering could break Google's render; check the API logs for Googlebot/WRS requests | [Hypothesis] |
| Secrets | No secrets found. `VITE_*` values are public by design (bundled into client JS). `.env` is gitignored. Not reproduced in this report | [Verified] ✅ |
| Asset access | All assets live in `public/` or are bundled. No robots blocking of JS/CSS | [Verified] ✅ |

---

## 12. Evidence-backed issues and prioritized recommendations

**Impact:** H/M/L · **Priority:** P0 (blocker) → P3 · **Effort:** L/M/H

| ID | Category | Finding | Evidence | Impact | Priority | Recommendation | Effort | Dependencies |
|---|---|---|---|---|---|---|---|---|
| SEO-001 | Technical | CSR-only. No content in initial HTML | `main.tsx`, `vite.config.ts`, `package.json` | H | P0 | Adopt SSR/prerender via React Router v7 framework mode (Stage 1 static routes → Stage 2 data) | H | — |
| SEO-002 | Technical | Only 4 indexable URLs. No event or platform URLs; details in modal | `App.tsx`, `ContestDetailsModal` | H | P0 | Introduce platform pages, then detail pages with stable `id-slug` URLs | H | SEO-001, API slug/ID stability |
| SEO-003 | Technical | Soft 404 for every unknown path | `vercel.json` rewrite, no `*` route | H | P0 | Add a `*` NotFound route with header/footer + `noindex`. With SSR, return a real 404 status | L (noindex) / M (status) | SEO-001 for true 404 |
| SEO-004 | Technical | Metadata (title, desc, canonical, OG) client-side only. Shared links preview wrong | `SEO.tsx`, share functions | H | P0 | Emit per-route head in server/prerendered HTML. Add OG/Twitter + 1200×630 image | M | SEO-001 |
| SEO-005 | Technical | Indexable error/empty states (API failure, missing env, "No contests found") | list components | M | P1 | Server-render fallback content. Add `noindex` on hard error states. Monitor API uptime for crawler render windows | M | SEO-001 |
| SEO-006 | On-page | No H1 on any route | homepage, list pages, bugbounty | M | P1 | One descriptive H1 per route; demote or reorder others | L | — |
| SEO-007 | Content | `/bug-bounties` is an empty page, indexable and in the sitemap | `Bugbounties/bugbounty.tsx`, `sitemap.xml` | M | P1 | `noindex` + remove from sitemap until real data exists (keep the nav link if desired) | L | — |
| SEO-008 | Content | Unsubstantiated stats ("25+ platforms" vs 17 listed, "1000+ contests daily", "10K+ reminders") | `homepage/stats.tsx`, `platforms.tsx` | M | P1 | Replace with verifiable live counts or remove | L | — |
| SEO-009 | Content | No crawlable explanatory copy on list pages | list components | H | P1 | Add H1, intro, "how it works / update frequency", platform links, short FAQ (genuine) | M | SEO-001 for full value |
| SEO-010 | Technical | Static, hand-maintained sitemap | `public/sitemap.xml` | M | P1 | Generate the sitemap from routes + API at build/request time with accurate `lastmod`. Add a sitemap index when detail pages land | M | SEO-002 |
| SEO-011 | Structured data | No Organization/WebSite/CollectionPage/ItemList | none found | M | P1 | Add JSON-LD in server HTML (see §6) | L | SEO-001 |
| SEO-012 | Structured data | `Event` markup absent; rich-result eligibility uncertain for online events | — | M | P2 | Add `Event` on detail pages for machine-readability. Expect rich results only for physical-venue hackathons; verify current Google docs | M | SEO-002 |
| SEO-013 | Performance | No code splitting; heavy animation libs; two Rive runtimes; antd for a drawer | `App.tsx`, `package.json` | M | P1 | `React.lazy` per route; lazy-load animations below the fold or after idle; use one Rive runtime; replace antd Drawer with a lightweight one; remove unused deps (after analyzer confirms) | M | — |
| SEO-014 | Performance | Continuous canvas rAF on homepage | `homepage/Squares.tsx` | M | P2 | Respect `prefers-reduced-motion`; pause when offscreen (IntersectionObserver); consider a static CSS background on mobile | L | — |
| SEO-015 | Performance | Images lack dimensions; 512 px icons for ≤48 px display; missing `default.png` | components, `public/icons` | M | P2 | Add width/height; ship 64/128 px WebP icons; add the default icon | L | — |
| SEO-016 | Performance | Full-catalogue fetch (`limit=1000` loop) on every page view | `fetchCompleteContestCatalog`, `fetchCompleteHackathonCatalog` | M | P2 | Server-side aggregate endpoint for counts and calendar month, or cache server-side; fetch the calendar month on demand | M | API change |
| SEO-017 | Technical | Trailing slash / host normalisation not enforced in config | `vercel.json` | L | P2 | Set `trailingSlash: false`; confirm www→apex 301 and HTTPS in Vercel | L | — |
| SEO-018 | On-page | Titles and descriptions miss key modifiers (Codeforces; India/online for hackathons) | `SEO.tsx` | M | P1 | Update per `KEYWORD_MAPPING.md` | L | — |
| SEO-019 | AI SEO | No content for non-JS AI crawlers; no feeds | architecture | M | P2 | SSR (SEO-001) + ICS feeds + optional `llms.txt` | M | SEO-001 |
| SEO-020 | Trust | No About / Privacy / Terms / Contact page routes | `App.tsx` | M | P2 | Add a lightweight About (who runs it, data sources, update cadence), Privacy, and Contact page | L | — |
| SEO-021 | Semantic | Dates not in `<time datetime>`; calendar not semantic | list components | L | P3 | Use `<time>`; keep the calendar as is visually, but give it a crawlable list equivalent | L | — |
| SEO-022 | Technical | Relative times and local-timezone formatting are incompatible with server HTML | format helpers | M | P1 (with SSR) | Render absolute ISO + IST in HTML; relative countdown on the client after hydration | L | SEO-001 |
| SEO-023 | Off-page | No evidence of Search Console, backlink, or brand signals (not in repo) | — | H | P1 | Verify GSC + Bing Webmaster; submit sitemaps; earn links (GitHub README, college CP clubs, communities) | M | — |

### Grouping

- **Critical blockers:** SEO-001, 002, 003, 004
- **Quick wins (≤1 day each, can be done before SSR):** SEO-006, 007, 008, 017, 018, plus a NotFound route with `noindex` (part of 003), GSC verification (023), and image dimensions/default icon (015)
- **Medium-term:** SEO-005, 009, 010, 011, 013, 014, 016, 020, 022
- **Long-term growth:** SEO-002 (detail pages), 012, 019, programmatic platform/mode/location pages, ICS feeds, guide content

---

## 13. Areas not verified (missing tools or access)

1. **Live HTTP responses.** The live site returned no content to the fetch tool, so the raw HTML served, status codes for unknown URLs, redirects (www/http), and response headers weren't observed. Confirm with `curl -I`, URL Inspection, and the Rich Results Test.
2. **Full `index.html` `<head>` and the exact tags emitted by `SEO.tsx`.** Markup was flattened in the repository export.
3. **Search Console data**: indexed pages, coverage, queries, crawl stats.
4. **Core Web Vitals**: field (CrUX) and lab (Lighthouse) data weren't measured.
5. **Bundle size**: no build was run (no `node_modules`). Use `vite build` + `rollup-plugin-visualizer`.
6. **API behaviour under crawler load**: latency, cold starts, CORS, rate limits.
7. **Keyword volumes, difficulty, competitor traffic**: no keyword tool access; all such metrics are marked for external validation in `KEYWORD_MAPPING.md`.
8. **Backlink profile and domain history.**
9. **Current Google Event rich-result eligibility for online events**: based on third-party 2026 summaries; confirm with the live Google documentation.
