# ContestHunt — Master Improvement & Implementation Checklist

> **Primary objective:** Improve ContestHunt's organic search visibility and earn rankings for relevant searches such as **upcoming coding contests**, **upcoming hackathons**, and useful long-tail queries. SEO is the highest product and engineering priority.

**Document purpose:** This is the persistent implementation checklist for AI coding agents working on the ContestHunt website. Keep this file updated as work progresses. The tasks below are a proposed roadmap based on the existing project documentation and SEO, architecture, and design audits; they are not claims that the work has already been completed.

---

## Mandatory rules for every AI agent

1. **Do not write test cases.** Do not create test files, test suites, test matrices, or test documentation. They consume tokens and are not part of the default workflow. Do not run broad test suites. Only perform a narrowly scoped verification when explicitly requested or when a task cannot responsibly be completed without it; explain why before doing so.
2. **Do not repeatedly read or re-audit the codebase.** First use the existing project documentation under `docs/architecture/`, `docs/design-system/`, and `docs/seo/`. Read only the specific file or code section needed for the task at hand. Do not repeat repository-wide discovery, architecture analysis, or audits that have already been completed. If documentation conflicts with implementation, inspect only the relevant files and update the documentation when appropriate.
3. **SEO is the top priority.** Prioritize work by its likely impact on crawlability, indexability, search intent coverage, useful content, and organic ranking. Do not spend time on cosmetic refactors while important SEO work remains. Preserve user experience and technical correctness, but resolve trade-offs in favour of the SEO objective.

### Existing SEO audit — source of truth

- The SEO audit has already been completed. Treat `docs/seo/SEO_AUDIT.md` (or the repository's existing path/name for the audit) as the diagnosis and evidence source; do not repeat the audit.
- This checklist is the implementation tracker, not a second audit. Checklist task IDs are local tracking IDs; `Audit reference` points to the original audit's recommendation IDs and sections.
- Preserve the audit's recommendation IDs `SEO-001` through `SEO-023` as references. When implementing a checklist task, consult only the relevant audit finding and note the corresponding audit ID(s) in the task or implementation log.
- If the audit report is not present at the documented path, locate it once using the existing documentation index or repository references; do not conduct a new audit as a substitute.
- The audit explicitly marks several items as hypotheses or unverified live checks. Do not convert those into facts without verification.

### Agent operating procedure

- Before starting, read this checklist and only the relevant existing documentation.
- Select a small, logically complete group of tasks. Do not start unrelated tasks.
- Update a task to `IN_PROGRESS` before implementation.
- Mark a task `COMPLETED` only after its acceptance criteria are actually satisfied and the change is verified to the extent appropriate for that task.
- If blocked, use `BLOCKED` and record the exact dependency. If intentionally postponed, use `DEFERRED`; do not mark it completed.
- Update the Progress Summary and append a short entry to the Implementation Log after each work session.
- Do not change task scope, delete tasks, or mark tasks complete merely because an audit recommended them.
- Keep changes focused. Avoid unnecessary dependencies, broad rewrites, and unrelated code cleanup.
- Never claim that rankings, indexing, traffic, or Core Web Vitals improved without suitable live evidence.

### Status definitions

- `NOT_STARTED` — not yet worked on.
- `IN_PROGRESS` — currently being implemented.
- `COMPLETED` — acceptance criteria met.
- `BLOCKED` — cannot proceed until a named dependency is resolved.
- `DEFERRED` — intentionally postponed; include a reason.

---

## Phase 0 — SEO baseline and audit mapping

### BASE-001 — Establish the SEO measurement baseline
**Priority:** P0 · **Status:** COMPLETED (2026-11-21)

- [x] Record the verified domain, canonical host, and production deployment URL (domain and canonical host recorded; no separate platform deployment URL was supplied, so none is recorded).
- [x] Capture current Google Search Console coverage, indexing, query, click, impression, and sitemap status where access is available.
- [x] Record current organic landing pages and query performance before implementation.
- [x] Separate measured facts from assumptions; do not invent baseline metrics.

**Acceptance criteria:** A dated baseline is documented, with unavailable data explicitly identified.

#### Baseline record — Google Search Console (captured 2026-11-21)

**Property and sitemap**

| Item | Value |
|---|---|
| GSC property | `contesthunt.in` |
| Canonical website | `https://contesthunt.in/` |
| Sitemap | `https://contesthunt.in/sitemap.xml` |
| Sitemap submitted | October 31, 2026 |
| Sitemap last read | November 12, 2026 |
| Sitemap status | Success |
| Discovered pages | 4 |
| Discovered videos | 0 |

**Search performance** (reporting period labelled "Last 3 months"; chart rows cover October 28–31 and November 1–18, 2026)

- The supplied GSC performance export contains **12 clicks** and **255 impressions** in the aggregated chart periods.
- The page-level report separately reports **12 clicks** and **297 impressions**.
- **Unresolved discrepancy:** the 255 vs 297 impression totals are preserved as reported. They must not be combined, and no explanation for the difference is asserted.

**Page-level performance**

| Page | Clicks | Impressions | Average position |
|---|---:|---:|---:|
| Homepage | 9 | 91 | 9.20 |
| `/contests` | 1 | 34 | 7.26 |
| `/hackathons` | 1 | 135 | 19.38 |
| `/bug-bounties` | 1 | 15 | 4.47 |

**Search queries observed:** `upcoming coding contests`, `upcoming hackathon`, `upcoming hackathons in india 2026`, `hackathon`, `hackathons`, `coding competitions`, `upcoming offline hackathons`.

**Limitation:** These are small observed samples. They are early visibility signals only, not reliable estimates of search volume, ranking opportunity, or keyword difficulty.

**Indexing coverage**

| Date | Indexed | Not indexed |
|---|---:|---:|
| November 6, 2026 | 5 | 4 |
| November 16, 2026 | 7 | 2 |

Recorded indexing exclusions (as of the November 16, 2026 report):

1. `https://www.contesthunt.in/bug-bounties`
   - Reason: Alternate page with proper canonical tag.
   - Last crawled: November 5, 2026.
   - The user manually confirmed that the `www` URL redirects to the non-`www` URL.
2. `https://api.contesthunt.in/`
   - Reason: Crawled – currently not indexed.
   - Last crawled: November 5, 2026.
   - This is the Klaxon API backend for the ContestHunt mobile application, not a public SEO landing page. The user confirmed it returns a JSON success response.
   - **Do not attempt to make this API root indexable.**

**Data not available / not captured:** Core Web Vitals field data, backlink data, and keyword search-volume or difficulty metrics were not captured and are not estimated here.

### BASE-002 — Verify production crawl and HTTP behaviour
**Priority:** P0 · **Status:** COMPLETED (2026-11-21; production verification and repository comparison both recorded; see the "BASE-002 closure" sections below)

- [x] Inspect production responses for `/`, `/contests`, `/hackathons`, and `/bug-bounties` (HTTP status checks completed 2026-11-21).
- [x] Check canonical tags, robots directives, page titles, and H1 presence in the initial HTML response for the four valid routes (completed 2026-11-21; results and evidence basis recorded in "BASE-002 closure — production verification findings" below).
- [x] Check an unknown URL. Result: it does **not** produce a genuine 404; it returns HTTP 200 with a blank page (confirmed soft-404, handed off to SEO-006).
- [x] Record any differences between repository configuration and production behaviour (completed 2026-11-21; see "BASE-002 closure — repository comparison" below).

**Acceptance criteria (adjusted 2026-11-21):** The four known routes and an unknown route have documented, verified HTTP and crawl behaviour. Any defect found (such as the unknown-route soft-404) must be documented and handed off to the relevant Phase 1 task; Phase 0 does **not** require the defect to be fixed. Phase 0 closure additionally requires the initial HTML metadata checks (title, canonical link, robots meta directive, H1 presence) to be verified and documented for the four valid routes.

**Closure note (2026-11-21):** All criteria are met: HTTP status for all four routes and the unknown route is verified; initial-HTML metadata is verified (homepage, both hosts) and documented, with `/contests` and `/hackathons` covered by the documented rewrite-based inference (their direct observation is NOT VERIFIED and is not a blocking uncertainty); defects are handed off to Phase 1 tasks.

#### Verified production HTTP results (user-verified, 2026-11-21)

| URL | HTTP status | Observed behaviour |
|---|---:|---|
| `/` | 200 | Homepage loads |
| `/contests` | 200 | Contests page loads |
| `/hackathons` | 200 | Hackathons page loads |
| `/bug-bounties` | 200 | Bug Bounties page loads |
| `/seo-check-404-test` | 200 | Blank white page |

The invalid URL was checked with Chrome DevTools' Disable cache option enabled and still returned HTTP 200. This is a **confirmed unknown-route / soft-404 problem**, linked to Phase 1 task **SEO-006 — Resolve unknown-route and soft-404 behaviour**. It is identified only, not fixed; SEO-006 remains NOT_STARTED.

#### Additional observations

- The user confirmed that `https://www.contesthunt.in/bug-bounties` redirects to `https://contesthunt.in/bug-bounties`.
- A supplied `/contests` DevTools screenshot showed the document request URL as `https://www.contesthunt.in/contests`, although the browser address bar showed the non-`www` hostname. **Host consistency requires investigation; the cause is not assumed.**
- The API root (`https://api.contesthunt.in/`) is a backend endpoint for the mobile application and must not be treated as a public website landing page.

#### Remaining verification (not yet performed — no values recorded)

> **Historical record (superseded 2026-11-21):** This table reflects the state before the final verification. The results are now recorded in "BASE-002 closure — production verification findings" below. The "Not yet verified" cells are retained unchanged as history.

Initial HTML checks for each of `/`, `/contests`, `/hackathons`, and `/bug-bounties`:

| Route | Page title | Canonical link | Robots meta directive | H1 in initial HTML |
|---|---|---|---|---|
| `/` | Not yet verified | Not yet verified | Not yet verified | Not yet verified |
| `/contests` | Not yet verified | Not yet verified | Not yet verified | Not yet verified |
| `/hackathons` | Not yet verified | Not yet verified | Not yet verified | Not yet verified |
| `/bug-bounties` | Not yet verified | Not yet verified | Not yet verified | Not yet verified |

#### BASE-002 closure — production verification findings (user-verified, 2026-11-21)

These findings were supplied from the completed production verification. The production audit was not repeated in this session.

| Check | Result | Scope / evidence basis |
|---|---|---|
| `https://contesthunt.in` | HTTP 200, no redirect | Verified (homepage, full response headers) |
| `https://www.contesthunt.in` | HTTP 200, no redirect | Verified (homepage, full response headers) |
| Initial HTML across the two hosts | Duplicate (same document served on both hosts) | Verified |
| `<title>` in initial HTML | Generic site-wide title | Verified |
| Canonical `<link>` in initial HTML | Absent | Verified |
| Meta description in initial HTML | Absent | Verified |
| Robots meta tag in initial HTML | Absent | Verified |
| `<h1>` in initial HTML | Absent | Verified |
| React root in initial HTML | Empty | Verified |
| `X-Robots-Tag` header | Not present | Verified on three URLs only: homepage on both hosts and the `www` Bug Bounties route |
| `/seo-check-404-test` | HTTP 200, blank page (soft 404) | Verified (see above) |

**Evidence basis for the four valid routes.** Full response-header inspection covered only the three URLs named above. The supplied findings do not itemise which routes' initial HTML was inspected, so direct per-route observation of the initial HTML for `/contests` and `/hackathons` is **NOT VERIFIED**. Their equivalence to the observed shell is derived from the repository catch-all rewrite (see comparison below), which serves the single `index.html` for every path. This is a documented inference from verified configuration, not a separate observation. It was judged not to be a blocking uncertainty for Phase 0 because the shell is one static file whose `<head>` carries no per-route content; any per-route difference introduced by client-side JavaScript (e.g. `react-helmet-async`) is not part of the initial HTML.

**Not verified (explicitly):**

- `X-Robots-Tag` on `/contests`, `/hackathons`, the apex `/bug-bounties`, and the unknown route: **NOT VERIFIED**.
- Full response headers (caching, redirects, security headers) for `/contests`, `/hackathons`, the apex `/bug-bounties`, and the unknown route: **NOT VERIFIED**.
- Whether the Open Graph / Twitter tags emitted by `src/components/SEO.tsx` appear in initial HTML: **NOT VERIFIED** (out of scope here; see audit B2/C13).
- Why the earlier DevTools observation (document request URL on `www` while the address bar showed the apex host) occurred: **NOT VERIFIED**; no cause is assumed.

**Superseded earlier observation (history retained).** The "Additional observations" above record a user-reported redirect from `https://www.contesthunt.in/bug-bounties` to `https://contesthunt.in/bug-bounties`. The later production verification found HTTP 200 without redirects on both hosts (homepage) and inspected full headers for the `www` Bug Bounties route. The two reports are not reconciled in the supplied findings; the reason for the discrepancy is **NOT VERIFIED**. For the host-level question, the later header-level result is treated as authoritative: both hosts serve the same content with no redirect. The earlier "host consistency requires investigation" item is carried forward as the Phase 1 duplicate-host follow-up.

#### BASE-002 closure — repository comparison (files inspected 2026-11-21: `vercel.json`, `index.html`, `docs/seo/SEO_AUDIT.md`, this checklist)

| Question | Repository result | Match with production |
|---|---|---|
| SPA rewrite explaining unknown routes returning 200? | **Yes.** `vercel.json` contains a single rewrite `/(.*)` → `/` and nothing else (no `redirects`, `headers`, `trailingSlash`, or `cleanUrls`). | Matches: explains HTTP 200 + shell for `/seo-check-404-test` and the single shell served for every route. The blank page additionally depends on the app having no catch-all route (audit A8, from `src/App.tsx`; `src/App.tsx` was not re-read in this session). |
| Does `index.html` match the observed initial HTML? | **Yes.** `<title>` is the generic "ContestHunt \| Coding Contests, Hackathons & Bug Bounties"; there is no canonical link, no meta description, no robots meta tag, no `<h1>`, and the body is `<div id="root"></div>` plus the module script. | Matches the verified production findings. |
| Canonical-host redirects configured in inspected files? | **No.** None in `vercel.json` or `index.html`. | Consistent with production: no redirect on either host. Audit A7, §11 and SEO-017 only hypothesised dashboard-level redirects; production shows none for the inspected URLs. Vercel dashboard, DNS and Cloudflare settings were not inspected (out of scope): **NOT VERIFIED**. |
| `X-Robots-Tag` configured? | **No** `headers` block in `vercel.json` (audit E11 agrees). | Consistent with no `X-Robots-Tag` on the three inspected URLs. |
| Does the existing SEO audit already document these issues? | Yes, largely; see below. | — |

**Already documented in `docs/seo/SEO_AUDIT.md` (not duplicated here):** CSR-only empty shell and no content in initial HTML (B1, audit SEO-001); client-side-only metadata and canonical (A4, B2, audit SEO-004); no H1 (C1, audit SEO-006); soft 404 from the catch-all rewrite (A8, B7, audit SEO-003); no meta-robots logic (A5); no redirect rules in the repository, with dashboard redirects only hypothesised (A7, §11, audit SEO-017).

**Differences / items newly established relative to the audit:**

1. **Duplicate-host serving is now production-confirmed.** The audit only hypothesised that www→apex redirects might exist in the Vercel dashboard; production shows both hosts return 200 with identical HTML and no redirect.
2. **`index.html` head is now fully read.** The audit marked it "Partially verified" (flattened export). Confirmed: no meta description, no canonical, no robots meta. It also contains an `og:site_name` meta tag and a `WebSite` JSON-LD block (`url`: `https://contesthunt.in/`), which the audit did not record (audit §6 / SEO-011 treat WebSite markup as absent; that is outdated for `WebSite` only). Whether these appear in the production initial HTML is **NOT VERIFIED** (not reported in the production findings).
3. **Host mismatch observation.** The `WebSite` JSON-LD hard-codes the apex host while the `www` host serves the same document without redirect or canonical tag. This is an observation only; no search impact is claimed.

No other relevant repository-vs-production difference was found. No application code, `vercel.json`, `index.html`, Cloudflare, Vercel, DNS, or deployment settings were modified.

**Handoffs (identified only — nothing below is implemented or marked complete):**

- Soft 404 → existing **SEO-006** (remains NOT_STARTED).
- www / non-www duplicate-host serving → Phase 1 follow-up "Canonical host consolidation" (see Phase 1).
- Missing initial-HTML title/description/canonical/H1/content → existing **SEO-001**, **SEO-002**, **SEO-003** (all remain NOT_STARTED).

### BASE-003 — Confirm analytics and search-console access
**Priority:** P1 · **Status:** COMPLETED (2026-11-21)

- [x] Confirm whether Google Search Console and web analytics are configured for the canonical domain.
- [x] Confirm that the correct production property is being monitored.
- [x] Document access or configuration dependencies without placing credentials in the repository.

**Acceptance criteria:** Monitoring availability and any missing setup steps are documented.

#### Current monitoring setup (2026-11-21)

| Item | Status |
|---|---|
| Google Search Console access | Confirmed |
| Correct property monitored | Confirmed: `contesthunt.in` |
| Sitemap submission | Confirmed |
| Sitemap processing | Success |
| Google Analytics 4 (website) | **Not configured**, as confirmed by the user |

**Gap / future action:** GA4 setup for the website is a future monitoring/configuration action. No website analytics tracking is configured; no analytics-based traffic data exists. This task is completed because its acceptance criteria require documenting current availability and missing setup, not performing the setup. GA4 configuration is not scheduled in this checklist yet and is not an implementation of this task.

### BASE-004 — Maintain a keyword and search-intent map
**Priority:** P0 · **Status:** COMPLETED (2026-11-21; intent mapping explicitly reviewed and confirmed by the user)

- [x] Map the primary target queries to the homepage and core listing pages.
- [x] Identify realistic long-tail opportunities such as platform-specific contests and hackathons.
- [x] Record search intent, target URL, and the unique value that page should provide.
- [x] Avoid assigning the same primary intent to multiple competing pages.

**Acceptance criteria:** Each planned SEO landing page has a distinct search intent and target URL.

#### Search-intent map

| Target URL | Purpose / unique value | Primary keyword / intent themes |
|---|---|---|
| `/` (Homepage) | Explain what ContestHunt is, what its mobile application does, and what opportunities users can discover. Communicate that ContestHunt helps users discover upcoming and currently running coding contests and hackathons. Serves as both a brand/product discovery page and an entry point to the opportunity listings. | ContestHunt; What is ContestHunt?; coding contests; hackathons; running contests; running hackathons |
| `/contests` | Help users discover upcoming and currently running coding contests and competitions. | Upcoming coding contests; running coding contests; ongoing coding contests; live coding contests; coding competitions; ongoing programming competitions |
| `/hackathons` | Help users discover upcoming and currently running hackathons, including India-relevant opportunities. | Upcoming hackathons; running hackathons; ongoing hackathons; live hackathons; hackathons in India; upcoming hackathons in India |
| `/bug-bounties` | Help users discover bug bounty programs and opportunities. | Bug bounty programs; bug bounty opportunities; active bug bounties; ongoing bug bounty programs |

**Update 2026-11-28 (Phase 2/3 decisions; the rows above are unchanged):**

| Target URL | Purpose / unique value | Intent themes | Indexation |
|---|---|---|---|
| `/bug-bounties` | Navigation only until a data source exists | — | `noindex` (SEO-012); the bug-bounty intent above is not served for now |
| `/contests/{platform}` (Codeforces, LeetCode, CodeChef, AtCoder, Yukicoder, NowCoder) | Next events of one platform + reviewed description | "{platform} contests", "{platform} weekly/rated round" (navigational) | Only with ≥ 3 current events (SEO-013) |
| `/hackathons/{platform}` (Devfolio, Unstop, Devpost) | Hackathons published on one platform | "{platform} hackathons" | Same rule |
| `/{type}/{platform}/{id}-{slug}` | One event: dates, mode/venue, description, source link | event name (navigational, long tail) | Only current events with a substantive description (SEO-014) |
| `/about`, `/privacy` | Brand/trust ("what is ContestHunt", "ContestHunt Miraidyo") | brand | Indexed |

India-focused and offline/online hackathon intents stay with `/hackathons`; no separate pages (SEO-015 deferred).

#### Keyword terminology guidance

- Users may use different words for events currently in progress. Explicitly account for all of: **running**, **ongoing**, and **live**. Do not optimise exclusively for the word "live".
- Use natural language in titles, headings, descriptions, and page content. Do not keyword-stuff or repeat synonyms unnaturally.
- Keep these status distinctions:
  - **Upcoming:** the event has not started.
  - **Running / Ongoing / Live:** the event is currently in progress or accepting participation, according to its actual status.
  - **Ended:** the event is no longer active.
- Do not make inaccurate claims about event participation availability.

#### Future keyword opportunities

- Platform-specific contest and hackathon landing pages are a possible Phase 3 opportunity (see SEO-013), subject to: sufficient real event data; unique useful content; a distinct search intent; and avoiding thin, duplicate, or automatically generated doorway pages.
- The current GSC samples are too small to establish keyword search volumes or difficulty. No such metrics are recorded.

---

---

## Phase 1 — Critical technical SEO

### SEO-001 — Make important page content crawlable
**Audit reference:** `SEO-001`
**Priority:** P0 · **Status:** COMPLETED (2026-11-20; verified against local build output and a local headless-Chrome hydration run. Production Vercel deploy not yet observed, see "Not verified" below)

- [x] Evaluate the current client-rendered React experience against crawler access and indexing needs.
- [x] Implement an appropriate rendering strategy for important public routes, such as prerendering or server rendering.
- [x] Ensure primary page content and meaningful metadata are present in the initial HTML response.
- [x] Do not migrate frameworks solely for the sake of migration; choose the smallest maintainable solution.

**Acceptance criteria:** Important public routes expose meaningful content and metadata without depending entirely on client-side execution. — **Met for `/`, `/contests`, `/hackathons` and `/bug-bounties` in the generated `dist/` output** (see "Implementation" below).

#### Implementation (2026-11-20) — chosen strategy: build-time prerendering

**Strategy.** `npm run build` is now `tsc -b && vite build && node scripts/prerender.mjs`. After the normal client build, `scripts/prerender.mjs` (plain Node ESM, no new dependencies) fetches the public contest/hackathon API once, builds `src/entry-server.tsx` with a Vite SSR build, renders `/`, `/contests`, `/hackathons`, `/bug-bounties` with `renderToString` + `StaticRouter`, and writes `dist/index.html`, `dist/contests/index.html`, `dist/hackathons/index.html`, `dist/bug-bounties/index.html`. The client hydrates them with `hydrateRoot` (`src/main.tsx` falls back to `createRoot` when `#root` is empty, e.g. unknown URLs and `vite dev`).

**Why this fits.** The app is a small Vite SPA with 4 static routes, no loaders, and data fetched in `useEffect`. Prerendering reuses the existing components, router, design system and API contracts with no framework migration. React Router framework mode would need route modules, loaders, a new build pipeline and Vercel adapter changes; a runtime SSR function would add a cold-starting server in front of an API that itself cold-starts (4–5 s). Content here changes slowly enough for a build-time snapshot.

**Data handling.**
- The script embeds the **raw API payloads** in each page as `<script type="application/json" id="contesthunt-snapshot">`. Components parse them with their own existing normalizers, so the snapshot format cannot drift from the live format. Seeds: first 20 upcoming contests and hackathons (`/contests`, `/hackathons`), plus 5 upcoming + 5 live of each (`/`).
- No data is invented. After mount, components fetch live data exactly as before and replace the snapshot. Seeds are consumed once (`consumeSeed`), so later SPA navigations start from the normal loading state.
- **States.** Loading: unchanged skeletons when no snapshot exists (dev, unknown routes). Empty: unchanged "No … found" messages. API error after hydration: if the refresh fails the build-time snapshot stays visible and the error is logged to the console; with no snapshot the existing error UI is shown.
- **Build failures are loud.** The build exits non-zero with an actionable message if either API is unreachable, returns a non-2xx status, `success !== true`, an invalid payload, or zero upcoming contests/hackathons. Empty listing pages are never published. No retries.
- **Hydration safety.** Anything dependent on the viewer's clock or timezone (countdowns such as "in 5h 28m", local-time formatting) renders stable text first (`Upcoming` / `Live now`, and a deterministic IST timestamp such as `21 Nov 2026, 08:30 am IST`) and switches to the existing local-time rendering after hydration via `useHydrated()` (`src/lib/prerender.ts`). The live feed refresh keeps the snapshot cards on screen instead of showing skeletons.
- **Freshness.** The snapshot reflects build time. Redeploys are manual (decision: no scheduled deploy hook or CI schedule). Visitors and crawlers that execute JS see live data after hydration. Stale snapshot content is still real API data, but event listings may lag until the next deploy.

**Metadata and canonical domain.** `src/components/SEO.tsx` stays the single source of truth (`seoPages` map, `SITE = "https://contesthunt.in"`). The prerender script moves the Helmet-rendered `<title>`, meta description, `og:*`, `twitter:card` and canonical tags into `<head>`, replacing the generic `index.html` title (exactly one `<title>` per page). Canonical URLs are absolute on `https://contesthunt.in/` (`/`, `/contests`, `/hackathons`, `/bug-bounties`). The build fails if a canonical is missing or not on that host. The www → apex redirect was NOT implemented (separate Phase 1 follow-up).

**Routing / `vercel.json`.** Vercel serves existing static files before rewrites, so `/contests` etc. now resolve to the generated `index.html` files. The catch-all rewrite now points at `/_shell.html`, a pristine copy of the empty client shell written by the script, so **unknown URLs keep the existing behaviour (HTTP 200 + empty shell, client renders nothing)** instead of receiving prerendered homepage content. Real 404 handling remains SEO-006 (NOT_STARTED).

**Files created:** `scripts/prerender.mjs`, `src/entry-server.tsx`, `src/lib/prerender.ts`.
**Files modified:** `package.json` (build script), `vercel.json` (rewrite target), `src/App.tsx` (exports `AppRoutes`), `src/main.tsx` (`hydrateRoot`), `src/components/Contests/contests.tsx`, `src/components/Hackathons/hackathons.tsx`, `src/components/homepage/contests.tsx`, `src/components/homepage/hackathons.tsx` (seed from snapshot, hydration-safe time text, keep snapshot on refresh failure). `SEO.tsx` and `index.html` are unchanged.

**Verified (local build output, `npm run build` against the live API):**
- Exactly one `<title>`, meta description, absolute canonical on `https://contesthunt.in/…`, `og:title`, `og:description`, `og:url`, `og:type`, and `twitter:card` in the initial HTML of all four routes.
- `/`: 20 real event cards (contests and hackathons) and the hero `<h1>` in the initial HTML. `/contests`: 20 real upcoming contest cards (names, platforms, IST start times, durations). `/hackathons`: 20 real upcoming hackathon cards. `/bug-bounties`: the page's existing static content (header, empty-state text, footer); it has no API data, nothing was added to make it look more useful (indexation decision stays with SEO-012).
- No skeleton placeholders remain on `/`; `/contests` and `/hackathons` retain one calendar skeleton (the calendar loads the full catalogue after mount, unchanged).
- Local headless Chrome, with a static server mimicking Vercel's file-then-rewrite order: all four pages hydrate with no React hydration-mismatch errors; the countdown switches from the stable label to the live value; client navigation `/` → `/contests` works, canonical/title update, one `<title>`; the search filter queries the API and updates the list; an unknown URL falls back to the empty shell (title falls back to the generic one, no canonical, `No routes matched` warning, same as before).
- No `VITE_*` names or secrets appear in `dist/` output; the API host does not appear in the generated HTML (the `VITE_*` API URLs were already public in the client bundle).
- `tsc -b` passes; ESLint reports 0 errors on changed files (4 `exhaustive-deps` warnings for `loadMoreContests` pre-date this change).

**Not verified / known limitations:**
- No Vercel deployment was observed. Production requires `VITE_CONTESTS_API_URL` and `VITE_HACKATHONS_API_URL` to be set for the **Build** environment in Vercel (not checked; the build will fail loudly if absent), and the Vercel build command must be `npm run build` with output dir `dist` (not checked). Confirm on a preview deploy before relying on it; the live Vercel behaviour of `/contests` vs `/contests/` is not verified.
- Snapshot freshness is build time; manual redeploys only.
- Unknown URLs remain soft 404s (HTTP 200) — SEO-006. No www → apex redirect — separate follow-up. `/bug-bounties` indexation — SEO-012.
- `/contests` and `/hackathons` have no `<h1>` and the visible sections are `<h3>`; heading hierarchy is SEO-003. Route metadata tuning is SEO-002; sitemap contents SEO-004. None were marked complete.
- Build now depends on the API being reachable (Render cold start adds ~5 s to the build) and fails if it is not.
- Server HTML is large (~270 KB per listing page) due to the embedded snapshot; performance tuning is Phase 5.

#### Architecture evaluation (2026-11-20) — recommendation (approved and implemented above)

- **Canonical domain (confirmed):** `https://contesthunt.in/` (non-www). The www → apex redirect remains the separate Phase 1 follow-up and is not part of SEO-001.
- **Evidence:** `vite.config.ts` has only the React plugin. `src/App.tsx` uses `BrowserRouter` with 4 static routes. `vercel.json` rewrites `/(.*)` → `/`. `src/components/SEO.tsx` uses react-helmet-async with a static path map. All list data is fetched in `useEffect` inside each feature component (no loaders).
- **Throwaway SSR probe (no repo files kept):** all four existing pages can be rendered with `renderToString` + `StaticRouter` without crashing (Rive, Lottie and Spline are not a blocker). Today the server output for `/` has the hero H1, nav, platform list and static sections but no contest or hackathon data. `/contests` and `/hackathons` render only the header, a skeleton and the footer. `/bug-bounties` renders its static empty-state text.
- **Live API check:** `klaxonv2.onrender.com/api/v1/{contests,hackathons}` returned HTTP 200 without authentication in 4–5 s (Render cold-start latency). No secrets are involved: the `VITE_*` URLs are already public in the client bundle.
- **Options compared:** (1) build-time prerender of the existing routes with the existing Vite toolchain; (2) React Router v7 framework mode; (3) a runtime SSR function on Vercel.
- **Recommended:** option 1, build-time prerender with a Vite SSR build, data seeded from the API at build time, hydrated on the client, and refreshed from the API after mount. See the plan presented in the session log.
- **Open dependencies (need owner decision):** (a) how often the snapshot is rebuilt (a scheduled Vercel Deploy Hook is a dashboard/CI change, not made); (b) Vercel build command and `VITE_*` env availability at build time are not in the repo and are NOT VERIFIED; (c) `vercel.json` rewrite must change so unknown URLs keep receiving the empty shell, not prerendered homepage content (full 404 handling stays in SEO-006); (d) the SEO-012 bug-bounty indexation decision.

### SEO-002 — Implement reliable route-level metadata
**Audit reference:** `SEO-004, SEO-018`
**Priority:** P0 · **Status:** COMPLETED (2026-11-27; verified against local `npm run build` output and a local headless-Chrome hydration/navigation run. Production deployment not yet observed.)

- [x] Ensure every indexable route has a unique title and meta description.
- [x] Ensure metadata accurately reflects the page's content and search intent.
- [x] Ensure canonical URLs are absolute, correct, and self-referencing where appropriate.
- [x] Ensure social sharing metadata is consistent with each page.

**Acceptance criteria:** Each indexable route has unique, accurate metadata and a correct canonical URL in crawlable HTML. — **Met for `/`, `/contests`, `/hackathons` and `/bug-bounties` in the generated `dist/` HTML.**

#### Findings (2026-11-27, generated `dist/` HTML after the SEO-001 build)

- Already correct and preserved: exactly one `<title>`, one meta description and one absolute `https://contesthunt.in/…` canonical per route; `og:title`, `og:description`, `og:url`, `og:type`, `twitter:card`; `og:site_name` from `index.html`; all emitted in `<head>` of the initial HTML; no duplicates; no metadata outside `<head>`.
- Gaps confirmed: no `og:image`, `twitter:image`, `twitter:title` or `twitter:description`; titles/descriptions lacked running/ongoing wording (BASE-004), India relevance on `/hackathons`, and Codeforces on `/contests` (audit SEO-018); the homepage description advertised bug bounty programs although the homepage's purpose in the keyword map is contest/hackathon discovery; the `/bug-bounties` description ("security challenges for developers and cybersecurity enthusiasts") described content the page does not have (it only shows an empty-state message).

#### Changes (single source of truth stays `src/components/SEO.tsx`; only that file changed)

| Route | Title before → after | Description before → after |
|---|---|---|
| `/` | `ContestHunt \| Coding Contests, Hackathons & Bug Bounties` → `ContestHunt \| Discover Coding Contests & Hackathons` | `Discover upcoming coding contests, hackathons and bug bounty programs. Explore competition schedules, deadlines and registration links.` → `ContestHunt helps you discover upcoming and running coding contests and hackathons from popular platforms, with schedules and links in one place.` |
| `/contests` | `Upcoming Coding Contests \| ContestHunt` → `Upcoming & Running Coding Contests \| ContestHunt` | `Explore upcoming coding competitions from platforms including LeetCode, CodeChef and AtCoder. Find schedules and contest links.` → `Find upcoming and running coding contests from platforms like LeetCode, Codeforces, CodeChef and AtCoder, with start times, durations and contest links.` |
| `/hackathons` | `Upcoming Hackathons \| ContestHunt` → `Upcoming & Ongoing Hackathons in India \| ContestHunt` | `Find upcoming hackathons and developer competitions. Explore event details, deadlines and registration opportunities.` → `Find upcoming and ongoing hackathons, including opportunities in India. Browse online and in-person events with dates, locations and event links.` |
| `/bug-bounties` | `Bug Bounty Programs \| ContestHunt` (unchanged) | `Explore bug bounty opportunities and security challenges for developers and cybersecurity enthusiasts.` → `Bug bounty programs and opportunities on ContestHunt. Listings are limited right now and will be added as they become available.` |

Social tags added to every route: `og:image` and `twitter:image` = `https://contesthunt.in/contesthunt.png` (the only existing brand image, 512×512), `og:image:alt` / `twitter:image:alt` = "ContestHunt logo", `twitter:title`, `twitter:description` (same values as the route title/description). `twitter:card` stays `summary`, which suits a square image.

Claims check: LeetCode, Codeforces, CodeChef and AtCoder are platforms the app lists (`src/components/homepage/contests.tsx`); the generated hackathons page contains India-located events and both online and offline modes. No statistics were added. The bug-bounty wording is deliberately modest; its indexation decision stays with SEO-012.

**Verified (local):** `npm run build` succeeds; the four generated HTML files each contain 1 title, 1 description, 1 canonical (correct host), `og:*`, `twitter:*` and image tags, with no metadata outside `<head>`. Local headless Chrome (static server mimicking Vercel file-then-rewrite): after hydration every route still shows exactly one of each tag with the same values; client-side navigation `/` → `/contests` → `/hackathons` → `/bug-bounties` → `/` updates title, description, canonical, `og:*` and `twitter:*` each time with no duplicates. The throwaway script lived in `/tmp` and was deleted; no test files were added.

**Not verified / limitations:** Production deployment not observed. Social-platform scrapers (Facebook, X, LinkedIn debuggers) not run. No 1200×630 social image exists; the 512×512 logo is used until one is designed (audit C13/SEO-004). Localhost browser run showed API "Failed to fetch" console errors (the API is not reachable from the local origin) and a headless-Chrome WebGL error from the Spline scene; neither relates to metadata. `/bug-bounties` indexation (SEO-012), headings (SEO-003), sitemap (SEO-004), unknown-route 404 (SEO-006) and www→apex redirect are untouched.

### SEO-003 — Fix heading hierarchy and page semantics
**Audit reference:** `SEO-006`
**Priority:** P0 · **Status:** COMPLETED (2026-11-27)

- [x] Add exactly one meaningful H1 to each primary page.
- [x] Use H2 and H3 elements in a logical hierarchy.
- [x] Use semantic page landmarks and meaningful link text.
- [x] Do not use heading tags only for visual styling.

**Acceptance criteria:** Each primary page has a clear semantic heading structure and one descriptive H1.

**Confirmed gaps before implementation (2026-11-27):** `/contests`, `/hackathons`, `/bug-bounties` had no `<h1>` (the bug-bounties heading was commented out); `/` had an H1 but no `<main>` and its contact section used `<footer>`; on `/contests` and `/hackathons` the first heading was an H3 (list title) with card titles at H3/H4 and the "Contest/Hackathon Calendar" label was a `<p>`; on `/` hackathon card titles were H4 under H3 column headings and the four stat numbers were H3; `<nav>` elements were unlabeled with two per page; the page-level content sections, search inputs, calendar `<aside>` and the contact textarea had no accessible names; card "Visit"/"Share" buttons repeated an identical label for every card.

**Result (generated HTML, identical after hydration):**
- `/` — H1 "Never miss a Coding Contest again"; H2 Coding Contests (H3 Upcoming Contests, Live Contests; H4 card titles) · Platforms Covered · Trending Hackathons (H3 Upcoming/Live Hackathons; H4 card titles) · Our Impact · Bug Bounties · Want to tell us something?
- `/contests` — H1 "Upcoming & Live Coding Contests"; H2 Upcoming/Live Contests (list); H2 Contest Calendar; H3 month label and H3 contest card titles.
- `/hackathons` — H1 "Upcoming & Live Hackathons in India"; H2 Upcoming/Live Hackathons (list); H2 Hackathon Calendar; H3 month label and H3 hackathon card titles.
- `/bug-bounties` — H1 "Bug Bounty Programs" (no other headings).
- Landmarks on all four routes: one `header` with `nav aria-label="Main"`, one `main`, one `footer`; named `section`s (via `aria-labelledby` to visible headings); `/contests` and `/hackathons` also have `aside aria-label="… calendar"` and labelled search inputs.
- The dynamic H1 text is static (not tied to filters); H1 copy was chosen to match the SEO.tsx titles without changing them.

**Limitation:** the H1 on `/bug-bounties` is visible and describes the page; whether the page should be indexed remains SEO-012. The tabbed list title and calendar month label update with filters but remain real H2/H3 headings.

### SEO-004 — Correct sitemap contents and generation
**Audit reference:** `SEO-010`
**Priority:** P0 · **Status:** COMPLETED (2026-11-27; verified against local `npm run build` output. Production deployment, live `https://contesthunt.in/sitemap.xml` availability and Google Search Console acceptance not observed.)

- [x] Include only canonical, indexable, useful URLs.
- [x] Remove empty, duplicate, redirected, or non-indexable pages.
- [x] Add new landing pages only when they are live and useful.
- [x] Keep sitemap URLs consistent with canonical URLs.
- [x] Prefer a maintainable generation process over a manually stale list as the URL set grows.

**Acceptance criteria:** The production sitemap is valid and contains only intended canonical indexable pages.

**Implementation (2026-11-27):**
- The hand-maintained `public/sitemap.xml` was removed. `scripts/prerender.mjs` now writes `dist/sitemap.xml` during `npm run build`, from the same `ROUTES` list that drives prerendering, so a route cannot be prerendered without being listed (and vice versa). The generator fails the build on duplicate URLs, non-https, non-`contesthunt.in` host, or query/hash URLs.
- No `<lastmod>`: pages are an API snapshot taken at build time and there is no reliable per-route content date; none was invented.
- Final URLs (4): `https://contesthunt.in/`, `/contests`, `/hackathons`, `/bug-bounties`. Each has a prerendered `dist/<route>/index.html` whose canonical equals the sitemap URL and which has no `noindex`.
- `/bug-bounties` **is included**, preserving the previous treatment. Its indexation decision remains SEO-012; this task did not change it.
- Architecture docs that pointed at `public/sitemap.xml` were updated to the new mechanism.

**Limitations:** `robots.txt` still references `https://contesthunt.in/sitemap.xml` (unchanged; SEO-005). The sitemap is only as current as the last build/deploy. Event/platform detail pages do not exist, so none are listed. If SEO-012 decides to noindex `/bug-bounties`, remove it from the sitemap list at that time.

### SEO-005 — Improve robots and crawler directives
**Audit reference:** `A1 / A5`
**Priority:** P1 · **Status:** COMPLETED (2026-11-27; verified against local `npm run build` output and repository configuration only. Live `https://contesthunt.in/robots.txt`, HTTP response headers, Google Search Console and Bing Webmaster were not observed.)

- [x] Verify `robots.txt` is accessible and references the correct sitemap.
- [x] Ensure important public content is not blocked.
- [x] Ensure private, internal, or low-value URL patterns are handled appropriately.
- [x] Keep crawler-specific rules deliberate and consistent.

**Acceptance criteria:** Robots directives support discovery of public pages and do not unintentionally block important content.

**Findings (2026-11-27, no code change required):**
- `public/robots.txt` is copied unchanged to `dist/robots.txt` by `vite build` (identical after `npm run build`). It has no `Disallow` rules: `User-agent: *` plus Googlebot, Bingbot, OAI-SearchBot, ChatGPT-User, GPTBot, ClaudeBot and PerplexityBot each `Allow: /`, and a single `Sitemap: https://contesthunt.in/sitemap.xml` (canonical HTTPS apex, matches the SEO-004 generated `dist/sitemap.xml`). The per-bot blocks are redundant with `*` but identical and consistent, so they were kept as a deliberate allowance for search and AI crawlers. The file uses CRLF line endings, which robots parsers accept.
- Nothing is blocked: the four public routes, `/assets/*` (JS/CSS) and `/icons/*` and logo images referenced by the prerendered HTML are all allowed.
- No private, internal or low-value URL patterns exist to disallow (no `/api` route or admin area in the app; the API is on a separate host; search/filter state is client-side and produces no URLs). No blanket or speculative `Disallow` was added.
- Page-level robots: no `robots`/`noindex`/`nofollow` meta in `index.html`, `src/` (including `SEO.tsx`), `scripts/prerender.mjs`, or any of the generated `dist/index.html`, `dist/contests/index.html`, `dist/hackathons/index.html`, `dist/bug-bounties/index.html`, `dist/_shell.html`. Default behaviour (index, follow) applies to all four routes, including `/bug-bounties` (indexation decision remains SEO-012).
- HTTP headers: `vercel.json` contains only the catch-all rewrite to `/_shell.html`; no `headers`, no `X-Robots-Tag`, no `_headers`/`_redirects` files. No Cloudflare config in the repository.

**Not verified / limitations:** Live robots.txt availability and `Content-Type`, live response headers (including any `X-Robots-Tag` set in the Vercel or Cloudflare dashboards), and Search Console/Bing robots reports were not inspected. The build artefact `dist/_shell.html` is a publicly reachable but unlinked empty SPA shell with no canonical; this was not treated as a confirmed issue and is left to SEO-006. www→apex redirect, soft 404 and `/bug-bounties` indexation are untouched (SEO-006, SEO-012).

### SEO-006 — Resolve unknown-route and soft-404 behaviour
**Audit reference:** `SEO-003`
**Priority:** P0 · **Status:** COMPLETED (2026-11-27; local routing verified with a throwaway static server that mimics "static file, else `404.html` with status 404". **Actual HTTP 404 behaviour and trailing-slash handling on Vercel are NOT verified until a deployment is inspected.**)

- [x] Ensure unknown paths return an actual 404 response.
- [x] Provide a useful not-found page with navigation back to valid sections.
- [x] Ensure invalid event or platform slugs do not silently render an unrelated page.
- [x] Keep Vercel routing rules aligned with the application's route handling.

**Phase 0 finding (linked from BASE-002, verified 2026-11-21):** The invalid URL `/seo-check-404-test` returned HTTP 200 and rendered a blank white page in production, with Chrome DevTools "Disable cache" enabled. This was a confirmed unknown-route / soft-404 problem. Cause (BASE-002 repository comparison): a catch-all rewrite in `vercel.json` served the SPA shell with HTTP 200.

**Acceptance criteria:** Invalid URLs return a real 404 and do not appear as valid indexed pages.

**Implementation (2026-11-27):**
- `src/pages/notfound.tsx` (new): not-found page using the existing header/footer and styling, with an H1, an explanation and a "Valid sections" nav linking to `/`, `/contests`, `/hackathons`, `/bug-bounties`. `<title>Page Not Found | ContestHunt</title>`, `<meta name="robots" content="noindex">`, no canonical. It does not depend on the URL.
- `src/App.tsx`: added a `*` route rendering `NotFoundPage`; the four real routes are now `caseSensitive`, so `/Contests` is not treated as a valid page. `SEO.tsx` is unchanged and returns nothing for unknown paths, so no valid-page metadata leaks onto the 404 page.
- `scripts/prerender.mjs`: renders `/404` to `dist/404.html` (no API data needed; empty snapshot embedded). The build fails if that page has a canonical or lacks `noindex`. `dist/_shell.html` is still generated exactly as before, as an artifact only; it is no longer a fallback. `/404` is not in `ROUTES`, so it is not in the sitemap.
- `vercel.json`: catch-all rewrite removed (file is now `{}`), so Vercel serves its native static 404 using `404.html`.
- Invalid event/platform slugs (`/contests/leetcode`, `/hackathons/123-foo`): the app has no detail routes, so these are ordinary unknown URLs and get the 404 page. No detail pages were introduced.
- Architecture docs updated: `AI_AGENT_GUIDE.md`, `ARCHITECTURE_DECISIONS.md`, `DEVELOPER_REFERENCE.md`, `FILE_STRUCTURE.md`, `PROJECT_ARCHITECTURE.md`.

**Local verification (not Vercel):**
- `npm run build` passes; output has `404.html`, `_shell.html`, `index.html`, `contests/`, `hackathons/`, `bug-bounties/`, `robots.txt`, `sitemap.xml`. ESLint: 0 errors (4 pre-existing warnings).
- Throwaway server (outside the repo, removed afterwards; serves a file or `<path>/index.html`, else `404.html` with status 404): `/`, `/contests`, `/hackathons`, `/bug-bounties` → 200; `/seo-check-404-test`, `/contests/leetcode`, `/hackathons/123-some-event` → 404; `robots.txt` and `sitemap.xml` → 200. `/Contests` → 200 only because the local macOS filesystem is case-insensitive, which is a local artefact; the app itself would show the 404 page after hydration.
- 404 HTML: contains the not-found title, `noindex`, no canonical, no homepage content, no data snapshot; links to the four valid sections.
- Headless Chrome: unknown URLs (including `/contests/leetcode`, `/hackathons/12-x`) hydrate to the not-found page with the URL preserved, 1 H1, 1 `main`, 0 canonicals, `noindex`, and the four section links; valid routes still show their own title, H1 and a single canonical; client-side navigation from the 404 page to `/hackathons` and header navigation to `/contests` work without a page reload. No console errors beyond the known local API fetch/WebGL noise. The screenshot could not be viewed, so visual layout was checked via DOM only.

**Not verified / Vercel dependencies:** the live HTTP status for unknown paths (relies on Vercel serving `404.html` for non-matching paths when no rewrite exists), whether Vercel resolves `/contests/` (trailing slash) and `/contests/index.html` as expected, response headers, and Search Console recrawl. Re-check these after the next deployment before relying on them. The previously reported www→apex redirect, `/bug-bounties` indexation (SEO-012), sitemap and robots were not touched.

### SEO-008 — Establish internal linking and crawl paths
**Audit reference:** `A15, SEO-002`
**Priority:** P1 · **Status:** COMPLETED (2026-11-27)

**Initial findings (2026-11-27, before changes):**
- Header (`header.tsx`): router `<Link>` (renders `<a href>`) to `/`, `/contests`, `/hackathons`, `/bug-bounties`, desktop nav always in the prerendered HTML; mobile drawer content only exists after the drawer opens (the desktop nav is in the HTML, hidden by CSS on mobile). Paths are canonical lowercase.
- Footer (`footer.tsx`): copyright and credit only, no links.
- Homepage "See All" buttons (`homepage/contests.tsx`, `homepage/hackathons.tsx`): plain `<a href="/contests">` / `<a href="/hackathons">`; crawlable and canonical, but they cause a full page reload instead of client-side navigation, and the anchor text "See All" is generic.
- Homepage bug-bounty section: no link to `/bug-bounties` (only the header reaches it).
- `/bug-bounties` page: empty state with no contextual links; other pages cross-link only through the header.
- No click-handler-only or modal-only navigation to any public route; no broken or non-canonical internal links found; no detail pages exist.

- [x] Ensure the homepage links to the primary contest and hackathon sections.
- [x] Add contextual links between relevant platform, category, and event pages as those pages become available (only the four public pages exist today; contextual links were added between them. Platform/category/event pages do not exist and none were invented, so links to them are for when those pages are built).
- [x] Ensure important pages are reachable through ordinary HTML links.
- [x] Avoid relying only on click handlers or modal interactions for discovery.

**Acceptance criteria:** Search engines and users can reach all important public pages through meaningful internal links. — **Met (verified locally, 2026-11-27).**

**Implementation (2026-11-27):**
- `src/components/homepage/footer.tsx`: added a "Footer" `<nav>` with router `<Link>`s to `/`, `/contests`, `/hackathons`, `/bug-bounties`. The footer is on every page (including 404), so every public page links to every other one twice (header + footer) in the prerendered HTML.
- `src/components/homepage/contests.tsx`, `homepage/hackathons.tsx`: the plain `<a href>` "See All" buttons are now router `<Link>`s (same `href`, same styling, no full page reload) with descriptive text, "See all upcoming/live contests" and "See all upcoming/live hackathons".
- `src/components/homepage/bugbounty.tsx`: added a "View bug bounty programs" link to `/bug-bounties`; the homepage previously had no body link to that page.
- `src/components/Bugbounties/bugbounty.tsx`: the empty state now links to `/contests` ("upcoming coding contests") and `/hackathons` ("hackathons in India") so the page is not a dead end.
- Not changed: header, routes, `SEO.tsx`, sitemap, robots, prerender script, `vercel.json`. No new routes or detail pages.

**Local verification:** `npm run build` passes; ESLint on the changed files is clean. Generated HTML contains the expected anchors (all `href`s are `/`, `/contests`, `/hackathons`, `/bug-bounties`; no uppercase, trailing-slash, query or absolute-host variants; no link targets outside the four routes, other than static assets): `/` has the footer links, the four "See all …" links and the bug-bounty link; `/contests`, `/hackathons`, `/bug-bounties` and `404.html` each have header and footer links to all four routes; `/bug-bounties` also has the two contextual links. Headless Chrome (local static server, removed afterwards): links are present after hydration on all four routes; footer, "See all …", "View bug bounty programs" links navigate client-side (no document reload, correct H1, one canonical, scroll reset). The homepage "See all …" links render only after the API data loads, which matches the existing behaviour; the prerendered HTML contains them.

**Remaining limitations:** the mobile header drawer is rendered only when opened, so the mobile-only header links are not in the static HTML, but the desktop nav (CSS-hidden on mobile) and the new footer nav are, so crawlers still see all four links. Live-site crawling and Search Console were not checked.

### Phase 1 follow-up — Canonical host consolidation (www / non-www)
**Audit reference:** `A7, SEO-017` · **Source:** BASE-002 (2026-11-21) · **Status:** NOT_STARTED (follow-up identified; not a counted task and not implemented)

- [ ] Choose the canonical host (the repository's `WebSite` JSON-LD in `index.html` uses `https://contesthunt.in/`; the final decision is **not recorded** here).
- [ ] Consolidate the non-canonical host to the canonical host (for example via a permanent redirect) at the appropriate layer. Which layer (Vercel, Cloudflare, DNS) should own it is **NOT VERIFIED**; no such rule exists in `vercel.json`.
- [ ] Re-verify after release that both hosts resolve to a single canonical host, that canonical tags (SEO-002) are consistent with it, and that the sitemap (SEO-004) uses only the canonical host.

**Verified problem (BASE-002):** `https://contesthunt.in` and `https://www.contesthunt.in` both return HTTP 200 with no redirect and serve duplicate initial HTML. No canonical tag exists in the initial HTML to disambiguate them. Impact on indexing is not measured and is not claimed.

**Acceptance criteria:** One canonical host serves content; the other redirects to it; canonical tags and the sitemap agree with the chosen host.

---

---

## Phase 2 — On-page SEO and content

### SEO-009 — Improve the homepage for its primary search intent
**Audit reference:** `C1, C3–C6, SEO-008, SEO-018`
**Priority:** P0 · **Status:** COMPLETED (2026-11-27; verified against local `npm run build` output and a local headless-Chrome hydration run. Production deployment and Search Console not observed.)

**Initial findings (2026-11-27, before changes):**
- H1 (`landingComponent.tsx`): "Never miss a Coding Contest again". It names only coding contests; hackathons and the brand name appear nowhere in the H1 or the hero copy.
- Hero paragraph: "Real-time schedules for [typewriter: Coding Contests / Hackathons / Bug Bounty Programs] from all major platforms". The typewriter text is client-only, so the prerendered HTML contains only "Real-time schedules for … from all major platforms". "Real-time" is not substantiated (listings are a build-time snapshot refreshed from the API on load).
- No visible text above the fold says what ContestHunt is, who it serves or why to use it. Hero CTAs are the Android download and a disabled "iOS coming soon" button; there is no CTA to `/contests` or `/hackathons` in the hero.
- H2 "Trending Hackathons": "Trending" is not backed by any ranking logic in the code; H2 "Coding Contests" is generic. No section on the page explains how listings are organised.
- "Platforms Covered" (17 logos, supported by `platforms.tsx`) and the bug-bounty empty state are accurate. "Our Impact" stats (25+/300+/1000+/10K+) are hard-coded and unsubstantiated; that is tracked by CONTENT-001 and is out of scope here.
- `SEO.tsx` homepage title ("ContestHunt | Discover Coding Contests & Hackathons") and description are accurate and on-intent; no change needed. Prerender renders the homepage through `entry-server.tsx`; new static copy in components is prerendered automatically.

- [x] Make the homepage clearly explain what ContestHunt offers and who it serves.
- [x] Naturally target the primary coding-contest and hackathon discovery intent.
- [x] Add useful explanatory copy rather than repeating keywords.
- [x] Ensure the main heading, title, description, and visible content communicate the same purpose.

**Acceptance criteria:** The homepage provides a clear, useful answer to its intended search query and has consistent metadata. — **Met (verified locally, 2026-11-27).**

**Content strategy:**
- Primary intent: discover upcoming and running coding contests and hackathons in one place (BASE-004 `/` row: ContestHunt / what is ContestHunt / coding contests / hackathons / running contests / running hackathons).
- Primary theme: "coding contests" + "hackathons". Secondary themes: upcoming / running events, platform names that are actually listed (Codeforces, LeetCode, CodeChef, AtCoder, Devfolio, Devpost, Unstop, HackerEarth), bug bounty programs (kept modest; listings are limited).
- Audience: students and competitive programmers; hackathon participants and teams; developers/security researchers (bug bounties).
- Value proposition: one place instead of checking each platform; upcoming vs live shown separately; platform search/filter, calendar and share; every listing links to the original platform.
- H1: "Discover Upcoming Coding Contests and Hackathons". Metadata unchanged (title/description already match this purpose).

**Implementation (2026-11-27):**
- `src/components/homepage/landingComponent.tsx`: replaced H1 "Never miss a Coding Contest again" with the H1 above; replaced the client-only typewriter line ("Real-time schedules for …") with a static, prerendered paragraph explaining what ContestHunt is; added two router `<Link>` CTAs ("Browse coding contests" → `/contests`, "Browse hackathons" → `/hackathons`) in front of the existing Android/iOS buttons; removed the now-unused `typewriter-effect` import (the dependency itself is left in `package.json`). Layout, styling and the Rive layer are unchanged.
- `src/components/homepage/about.tsx` (new) and `src/pages/homepage.tsx`: one compact section after the hero, H2 "What is ContestHunt?", with H3s "Coding contests", "Hackathons", "Bug bounty programs" (each with a descriptive internal link), "Who it is for" and "Why use ContestHunt". Uses the existing section/card styling. Every statement is backed by the code (listing pages, upcoming/live split, platform filter, Add Calendar, Share, outbound links); no counts or rankings.
- `src/components/homepage/hackathons.tsx`: H2 "Trending Hackathons" → "Upcoming and Live Hackathons" ("Trending" had no ranking logic behind it).
- Not changed: `SEO.tsx`, sitemap, robots, routes, prerender script, `vercel.json`.

**Local verification:** `npm run build` passes. `dist/index.html`: exactly one `<h1>` with the new text; the hero paragraph, "What is ContestHunt?" section and CTAs are in the static HTML; title, meta description and canonical (`https://contesthunt.in/`) unchanged. Headless Chrome (temporary local static server, removed afterwards) after hydration: still one H1, one title/canonical, new content present. ESLint clean on the four changed files.

**Remaining / not verified:** production deploy, Search Console and ranking effects (none claimed). The "Our Impact" stats (25+/300+/1000+/10K+) are still unsubstantiated and unchanged; CONTENT-001 owns that. The "Platforms Covered" copy still says "bug bounty platforms" although the platform list is mostly contest/hackathon platforms (not changed). Platform names in the copy were checked against `platforms.tsx` and the contest/hackathon platform maps only; per-platform coverage of live data was not checked.

### SEO-010 — Strengthen the contests landing page
**Audit reference:** `C1, C3–C5, SEO-009`
**Priority:** P0 · **Status:** COMPLETED (NOT_STARTED → IN_PROGRESS → COMPLETED 2026-11-28; local build, lint and production-preview verification passed)

- [x] Provide crawlable introductory content explaining the contest listing and its value.
- [x] Make upcoming, ongoing, and ended states understandable in page content.
- [x] Ensure useful contest information is accessible beyond client-only interactions.
- [x] Keep pagination and filters from creating uncontrolled duplicate indexable URLs.

**Acceptance criteria:** `/contests` is a useful, crawlable landing page for coding-contest discovery.

**Initial findings (2026-11-28):** H1 "Upcoming & Live Coding Contests" followed directly by search/filters; no explanation of statuses, the calendar, times or where registration happens. Prerendered HTML already contained 20 real upcoming cards (SEO-001). Cards had no crawlable link to anything except the external platform. Filters, search, calendar month and pagination live in component state only (`useSearchParams`/history writes: none in `src/`), so no filter URLs exist.

**Implementation:** `components/Contests/contests.tsx`: one-paragraph lead under the H1 (`ListingLead`), and a "How the contest list works" guide **below** the listings (`ListingGuide`): Upcoming / Live ("running or ongoing") / Ended, finding a contest (search, status, platform, calendar, time zone), taking part (original platform; reminder via Android app). Guide links to published platform pages (from build data) and to `/hackathons`, `/about`. Card titles link to the contest's own page when one was generated (SEO-014). Search, filters, calendar, pagination and card actions untouched. Generated `/contests` HTML: 1 H1, H2 "Upcoming Contests", 20 H3 cards, H2 guide, links to 3 platform pages and 20 event pages.

**Verification (2026-11-28, full local verification, production build):** `npm ci` (lockfile) and `npm run build` (`tsc -b && vite build && node scripts/prerender.mjs`) passed against the live API: 35 contest + 189 hackathon records; 239 pages (51 indexable, 188 noindex), 224 event pages (38 indexable), 234 JSON files, `404.html`, sitemap with 51 URLs. Full `npx eslint .`: 0 errors, 4 pre-existing `exhaustive-deps` warnings (`Contests/contests.tsx` 3612/3641, `Hackathons/hackathons.tsx` 2085/2109; not touched). Generated HTML audited (one title, one H1, exact self-canonical + og:url on indexable pages, no canonical/og:url on noindex pages, unique indexable titles and descriptions, sitemap = 51 unique `https://contesthunt.in/` URLs, no query strings, every URL matches an indexable page). Browser checks used headless Google Chrome (Playwright) against `dist/` served by a throwaway static server that mimics Vercel (file → `/index.html` → `404.html` with HTTP 404) on `localhost:5173`; no console errors, hydration errors, failed requests or horizontal overflow on the routes listed below. **Local only:** the real Vercel HTTP status codes, the live sitemap/robots, Search Console and indexing are NOT verified.

**Evidence (SEO-010):** `/contests` (served from `dist/`): 200, one title, one H1 "Upcoming & Live Coding Contests", self-canonical `https://contesthunt.in/contests`, no robots tag; lead paragraph and "How the contest list works" guide are in the prerendered HTML; the guide links only contest platforms with a profile and current events (Codeforces, LeetCode, AtCoder, Yukicoder, NowCoder; CodeChef omitted) plus `/hackathons` and `/about`; no hackathon platform in the contest guide. Hydration: no console/React errors. Clicking Upcoming/Live/Ended/Load more leaves the URL at `/contests` (state-only, no filter or pagination URLs). Card title → event page and guide → platform page are client-side navigations (no full reload).

**Production follow-up (does not block this task):** after deploy, confirm the live `/contests` HTML and HTTP 200, and that Search Console accepts the sitemap. Tracked in Phase 7 (production validation).

### SEO-011 — Strengthen the hackathons landing page
**Audit reference:** `C1, C3–C5, SEO-009, SEO-018`
**Priority:** P0 · **Status:** COMPLETED (NOT_STARTED → IN_PROGRESS → COMPLETED 2026-11-28; local build, lint and production-preview verification passed)

- [x] Provide crawlable introductory content explaining hackathon discovery.
- [x] Explain relevant participation details and available filters where supported by the data.
- [x] Ensure useful hackathon information is accessible beyond client-only interactions.
- [x] Keep pagination and filters from creating uncontrolled duplicate indexable URLs.

**Acceptance criteria:** `/hackathons` is a useful, crawlable landing page for hackathon discovery.

**Initial findings (2026-11-28, from the 25 hackathon records in the last build's snapshot):** `mode` present on 25/25 (17 offline, 8 online); `location` present on 18/25, free-text venue addresses (16 of the 17 offline events in India, 1 in Thailand), so no reliable city/state field; prize fields null on 25/25; descriptions rich on Devfolio, templated on Unstop ("… - Unstop opportunity: …"), "nill" on one Devpost record. The API supports a `mode` filter but the page has no mode filter UI (unchanged; possible follow-up). Filters/pagination are state-only, as on `/contests`.

**Implementation:** `components/Hackathons/hackathons.tsx`: lead paragraph (platforms; many in-person college events in India; mode and venue only when listed) and "How the hackathon list works" guide below the listings: Upcoming (organiser deadlines can precede the start), Live, Ended, Online or in person, Prizes ("only when the source listing includes them"), finding a hackathon, taking part. Platform links, card-title links to hackathon pages, links to `/contests` and `/about#contact`. Existing UI untouched.

**Verification (2026-11-28, full local verification, production build):** `npm ci` (lockfile) and `npm run build` (`tsc -b && vite build && node scripts/prerender.mjs`) passed against the live API: 35 contest + 189 hackathon records; 239 pages (51 indexable, 188 noindex), 224 event pages (38 indexable), 234 JSON files, `404.html`, sitemap with 51 URLs. Full `npx eslint .`: 0 errors, 4 pre-existing `exhaustive-deps` warnings (`Contests/contests.tsx` 3612/3641, `Hackathons/hackathons.tsx` 2085/2109; not touched). Generated HTML audited (one title, one H1, exact self-canonical + og:url on indexable pages, no canonical/og:url on noindex pages, unique indexable titles and descriptions, sitemap = 51 unique `https://contesthunt.in/` URLs, no query strings, every URL matches an indexable page). Browser checks used headless Google Chrome (Playwright) against `dist/` served by a throwaway static server that mimics Vercel (file → `/index.html` → `404.html` with HTTP 404) on `localhost:5173`; no console errors, hydration errors, failed requests or horizontal overflow on the routes listed below. **Local only:** the real Vercel HTTP status codes, the live sitemap/robots, Search Console and indexing are NOT verified.

**Evidence (SEO-011):** `/hackathons`: 200, one title, one H1 "Upcoming & Live Hackathons in India", self-canonical, no robots tag, no console errors. The guide links Devfolio, Unstop and Devpost (all ≥ 3 current events in this build) plus `/contests`, `/about#contact`, `/about`; no contest platform appears. Hackathons → Devfolio platform page → event page works as client navigation; a listing card title opens its event page. Filters/pagination do not change the URL.

**Production follow-up (does not block this task):** after deploy, confirm the live `/hackathons` HTML and HTTP 200. Tracked in Phase 7 (production validation).

### SEO-012 — Decide the bug-bounty page's indexation strategy
**Audit reference:** `C7, SEO-007`
**Priority:** P1 · **Status:** COMPLETED (NOT_STARTED → IN_PROGRESS → COMPLETED 2026-11-28; decision implemented and verified locally)

- [x] Verify whether the product has reliable, useful bug-bounty data.
- [x] If the page remains empty or thin, remove it from the sitemap and apply an appropriate noindex or route strategy.
- [ ] If the page is retained, provide genuinely useful content and working listings. *(Not applicable: Option B chosen.)*
- [x] Do not index an empty-state page as a search landing page.

**Acceptance criteria:** The route is either a useful indexable page or is intentionally excluded from indexing.

**Evidence:** no bug-bounty data source exists in the website (`components/Bugbounties/bugbounty.tsx` and `homepage/bugbounty.tsx` are static empty states; no env var or fetch); the two configured APIs are contests and hackathons only. The Play Store listing mentions a bounty feed in the app, but no website data or verified API endpoint exists, so nothing can be listed without inventing content. GSC baseline (BASE-001): `/bug-bounties` had 1 click / 15 impressions — visitors land on "No bug bounties available right now".

**Decision — Option B (2026-11-28):** keep the route for navigation, exclude it from indexing. `STATIC_PAGES["/bug-bounties"].noindex = true` → `<meta name="robots" content="noindex, follow">`, **no canonical, no og:url** (avoids a mixed signal); the prerender builds the sitemap only from indexable pages, so it is excluded automatically and the build fails if a noindex page ever gains a canonical. Removed from the header navigation; still linked from the footer and the homepage's modest discovery link. Expected effect: the URL drops out of the index over time (the 1 recorded click will likely be lost). Revisit when a real bug-bounty data source exists.

**Verification (2026-11-28, full local verification, production build):** `npm ci` (lockfile) and `npm run build` (`tsc -b && vite build && node scripts/prerender.mjs`) passed against the live API: 35 contest + 189 hackathon records; 239 pages (51 indexable, 188 noindex), 224 event pages (38 indexable), 234 JSON files, `404.html`, sitemap with 51 URLs. Full `npx eslint .`: 0 errors, 4 pre-existing `exhaustive-deps` warnings (`Contests/contests.tsx` 3612/3641, `Hackathons/hackathons.tsx` 2085/2109; not touched). Generated HTML audited (one title, one H1, exact self-canonical + og:url on indexable pages, no canonical/og:url on noindex pages, unique indexable titles and descriptions, sitemap = 51 unique `https://contesthunt.in/` URLs, no query strings, every URL matches an indexable page). Browser checks used headless Google Chrome (Playwright) against `dist/` served by a throwaway static server that mimics Vercel (file → `/index.html` → `404.html` with HTTP 404) on `localhost:5173`; no console errors, hydration errors, failed requests or horizontal overflow on the routes listed below. **Local only:** the real Vercel HTTP status codes, the live sitemap/robots, Search Console and indexing are NOT verified.

**Evidence (SEO-012):** generated `dist/bug-bounties/index.html` has `<meta name="robots" content="noindex, follow">`, one title, one H1 "Bug Bounty Programs", **no canonical and no og:url**; `/bug-bounties` is absent from `sitemap.xml` (51 URLs checked); the route still renders (200 locally) after hydration with no console errors; footer link `/bug-bounties` navigates client-side; `robots.txt` unchanged (allow-all + sitemap). Header navigation does not link it.

**Production follow-up (does not block this task):** confirm the live page serves the `noindex` meta tag and watch Search Console for the URL dropping out of the index. The 1 recorded GSC click for this URL will likely be lost, as recorded in the decision. Tracked in Phase 7 (production validation).

### CONTENT-001 — Replace unsupported homepage statistics
**Audit reference:** `C6, SEO-008`
**Priority:** P0 · **Status:** COMPLETED (NOT_STARTED → IN_PROGRESS → COMPLETED 2026-11-28; verification task, evidence below)

- [x] Verify claims such as platform counts, daily contest counts, and reminder counts.
- [x] Remove, correct, or dynamically derive claims that cannot be substantiated.
- [x] Do not display invented or misleading numbers.

**Acceptance criteria:** Every public numerical claim is supported by current, verifiable product data. — **Met.**

**Verification (2026-11-28):**
| Claim | Evidence available | Result |
|---|---|---|
| 25+ platforms covered | `platforms.tsx` lists 17 platforms; the latest snapshot has events from 11 platforms; "covered" ≠ "has events" | Not verifiable → not shown |
| 300+ active coders | The website has no accounts or user analytics; Play Store shows "100+ downloads" (a band, not active users) | Not verifiable → not shown |
| 1,000+ contests tracked daily | API pagination totals in the last build: 35 contest and 189 hackathon records in total | Contradicted → not shown |
| 10K+ daily reminders sent | Reminders are an app feature; no website or API data | Not verifiable → not shown |
| "20+ platforms" (text inside the app banner on the homepage Explore screenshot) | Same as the first row; the Play listing itself says "12+" | Not verifiable → screenshot replaced with the real Explore screen showing the "Never miss a contest again" banner (no numbers) |

`components/homepage/stats.tsx` was already not rendered (2026-11-28 redesign) and has now been **deleted** so the numbers cannot return by accident. Remaining public numbers are computed from live data or code (listing counts, "Showing n of m", "20 per request", platform-page counts) or are event facts from the source (dates, durations). No replacement statistics were introduced. Generated HTML for all routes contains none of the four claims.

### CONTENT-002 — Improve explanatory content on core pages
**Audit reference:** `C4, SEO-009`
**Priority:** P1 · **Status:** COMPLETED (NOT_STARTED → IN_PROGRESS → COMPLETED 2026-11-28; local verification passed)

- [x] Add concise, genuinely useful explanations to homepage, contests, and hackathons pages.
- [x] Explain how listings are organized and how users can discover opportunities.
- [x] Avoid generic filler and keyword stuffing.

**Acceptance criteria:** Core pages provide useful context beyond headings, filters, and event cards.

**Findings and implementation:** the homepage already explains the product, collection, app vs web and the path to the original platform (2026-11-28 redesign); it was **not** changed to avoid duplication. The gaps were on the listing pages (status meanings, filters, time zones, where registration happens, prize/mode caveats), now covered by the SEO-010/SEO-011 guides with distinct copy per page (no shared paragraphs). "How opportunities are collected" is explained once, on `/about` ("Where the listings come from"), and linked from both guides.

**Verification (2026-11-28, full local verification, production build):** `npm ci` (lockfile) and `npm run build` (`tsc -b && vite build && node scripts/prerender.mjs`) passed against the live API: 35 contest + 189 hackathon records; 239 pages (51 indexable, 188 noindex), 224 event pages (38 indexable), 234 JSON files, `404.html`, sitemap with 51 URLs. Full `npx eslint .`: 0 errors, 4 pre-existing `exhaustive-deps` warnings (`Contests/contests.tsx` 3612/3641, `Hackathons/hackathons.tsx` 2085/2109; not touched). Generated HTML audited (one title, one H1, exact self-canonical + og:url on indexable pages, no canonical/og:url on noindex pages, unique indexable titles and descriptions, sitemap = 51 unique `https://contesthunt.in/` URLs, no query strings, every URL matches an indexable page). Browser checks used headless Google Chrome (Playwright) against `dist/` served by a throwaway static server that mimics Vercel (file → `/index.html` → `404.html` with HTTP 404) on `localhost:5173`; no console errors, hydration errors, failed requests or horizontal overflow on the routes listed below. **Local only:** the real Vercel HTTP status codes, the live sitemap/robots, Search Console and indexing are NOT verified.

**Evidence (CONTENT-002):** the contests and hackathons guides and the About page are present in the prerendered HTML and after hydration; the contest and hackathon guides use distinct copy and neither names the other's platforms; no keyword lists. Homepage unchanged by this task (SEO-009 content kept).

### CONTENT-003 — Add platform descriptions from reliable information
**Audit reference:** `§8–9`
**Priority:** P1 · **Status:** COMPLETED (NOT_STARTED → IN_PROGRESS → COMPLETED 2026-11-28; all 9 profiles re-checked against first-party sources where reachable)

- [x] Write concise descriptions for platforms that have dedicated landing pages.
- [x] Verify platform descriptions and avoid unsupported claims.
- [x] Keep descriptions distinct rather than reusing the same template text verbatim.

**Acceptance criteria:** Platform pages contain accurate, unique introductory information.


**Update 2026-11-28 — Yukicoder and NowCoder profiles added** (contest platforms only; the hackathon profiles and the Codeforces/LeetCode/CodeChef/AtCoder profiles are untouched). First-party sources fetched 2026-11-28: `https://yukicoder.me/` (home: the site is run to practise competitive programming and algorithms and connects people who want to solve problems with people who want to write them; contests listed at `https://yukicoder.me/contests`; the site is in Japanese) and `https://ac.nowcoder.com/` (牛客竞赛, "专业的编程算法训练平台": ACM school contests, ICPC, CCPC, CSP and NOI training; contests listed under `/acm/contest/vip-index`; the site is in Chinese). Series names in the "listing" sentences (Advent Calendar Contest; 牛客周赛, 小白月赛, 练习赛) come from ContestHunt's own data. The sites' text is Japanese/Chinese and was paraphrased, not copied. No first-party English "about" page was found (`yukicoder.me/about` is a 404), so the intros are limited to what the home pages state. Not claimed: size, ranking, popularity, schedule, partnership. Each page carries the existing non-affiliation line. Checked: intro, listing, meta description, slug, name and apiNames are unique across all 9 profiles. Full build and hydration checks were completed later the same day (see re-verification below).

**Implementation:** `src/lib/platformProfiles.ts` — 9 reviewed profiles (Codeforces, LeetCode, CodeChef, AtCoder, Yukicoder, NowCoder, Devfolio, Unstop, Devpost), each with a unique intro, "what ContestHunt lists" sentence and meta description. Sources: each platform's own site (CodeChef contests page and Starters announcements; Unstop's "Dare2Compete is now Unstop" post; Devpost home/help pages) and the event names in ContestHunt's own data (e.g. "Weekly/Biweekly Contest", "Educational Codeforces Round", "AtCoder Beginner/Grand/Heuristic Contest"). No rankings, sizes, schedules that may change, or partnerships; each page states ContestHunt is not affiliated. No descriptions were written for platforms without a page.

### CONTENT-004 — Add trust and company information
**Audit reference:** `C14, SEO-020`
**Priority:** P1 · **Status:** IN_PROGRESS (NOT_STARTED → IN_PROGRESS 2026-11-28; About/Contact/Privacy implemented and verified against behaviour; Terms of Service needs an owner decision)

- [x] Ensure users can find clear information about ContestHunt and its purpose.
- [x] Provide appropriate contact and support information.
- [ ] Add or verify privacy and terms pages where required by the product's actual practices. *(Privacy done; Terms not created — see below.)*
- [x] Do not publish legal or privacy claims that have not been reviewed against actual behaviour.

**Acceptance criteria:** Users can understand who operates the service, how to contact it, and where to find relevant policies.

**Findings:** before this work there was no About, Contact, Privacy or Terms page; contact existed only as a homepage `mailto:`. Verified facts: e-mail `mail.miraidyo@gmail.com` (code + Google Play support e-mail); developer "MiraiDyo", India (Google Play listing); no official Miraidyo website found (other "Miraido" companies are unrelated), so "Powered by Miraidyo" is not linked. Website data behaviour checked in code: no accounts/forms/cookies/`localStorage`; Vercel Analytics (`App.tsx`), Google Fonts (`index.html`), browser requests to the event API, external banner images, share via Web Share/clipboard.

**Implementation:** `/about` (what it does, where listings come from, independence, who makes it, `#contact` section) and `/privacy` (factual website data notice, dated, no compliance/retention/security claims; app practices referred to the Play listing's Data safety section). Both indexable, in the sitemap, linked from the footer. The animation-library CDN statement is based on the libraries' default loaders, not on a network trace — re-check with DevTools after the next build.

**Blocker for COMPLETED:** Terms of Service would state the operator's commitments (liability, acceptable use, governing law). These cannot be derived from code and need an owner (and ideally legal) decision; no Terms link is shown until then.

**Verification (2026-11-28, full local verification, production build):** `npm ci` (lockfile) and `npm run build` (`tsc -b && vite build && node scripts/prerender.mjs`) passed against the live API: 35 contest + 189 hackathon records; 239 pages (51 indexable, 188 noindex), 224 event pages (38 indexable), 234 JSON files, `404.html`, sitemap with 51 URLs. Full `npx eslint .`: 0 errors, 4 pre-existing `exhaustive-deps` warnings (`Contests/contests.tsx` 3612/3641, `Hackathons/hackathons.tsx` 2085/2109; not touched). Generated HTML audited (one title, one H1, exact self-canonical + og:url on indexable pages, no canonical/og:url on noindex pages, unique indexable titles and descriptions, sitemap = 51 unique `https://contesthunt.in/` URLs, no query strings, every URL matches an indexable page). Browser checks used headless Google Chrome (Playwright) against `dist/` served by a throwaway static server that mimics Vercel (file → `/index.html` → `404.html` with HTTP 404) on `localhost:5173`; no console errors, hydration errors, failed requests or horizontal overflow on the routes listed below. **Local only:** the real Vercel HTTP status codes, the live sitemap/robots, Search Console and indexing are NOT verified.

**Behaviour check (2026-11-28, production build in Chrome):** requests on `/`, `/contests`, `/about`, `/privacy` went only to the site itself, `fonts.googleapis.com`/`fonts.gstatic.com` and (contests) the event API; `/` also loaded `unpkg.com` (the Rive animation runtime), which confirms the privacy page's statement that animation libraries may load runtime files from public CDNs. After visiting four pages `localStorage` and `sessionStorage` were empty and there were no cookies (matching "no cookies of its own, no browser storage"). `src/` has no `localStorage`/`cookie` use; `@vercel/analytics` is imported in `App.tsx` (the `/_vercel/insights` script only exists on Vercel, so it was not observable locally). About and Privacy: 200, one H1, self-canonical, in the sitemap; contact e-mail `mail.miraidyo@gmail.com` (mailto) and `About → Contact us` (`/about#contact`) work as client navigation; the footer links About, Contact and Privacy. No Terms link exists. **Not verified:** Vercel Analytics behaviour in production; legal accuracy of the privacy text.

**Remaining blocker:** the Terms of Service owner decision (see above). Stays IN_PROGRESS.

### CONTENT-005 — Improve event information quality
**Audit reference:** `§6, §9`
**Priority:** P1 · **Status:** COMPLETED (NOT_STARTED → IN_PROGRESS → COMPLETED 2026-11-28; local verification passed)

- [x] Show verified event dates, organizer/platform, participation mode, and source links when available.
- [x] Make stale, ended, or unavailable events clear.
- [x] Avoid presenting missing data as confirmed facts.
- [x] Link users to the original event source for authoritative details.

**Acceptance criteria:** Event information is useful, current to the extent supported by the data, and transparent about its source.

**Data-quality findings (49 records in the last snapshot):** contests have no mode/location/prize/tags/difficulty; 17 of 24 contest descriptions are templated ("{Platform} contest: {name}"); LeetCode descriptions are Slate JSON; one TopCoder description starts with a Python-style dict dump; Code360 text is mostly promotional; one Code360 "contest" runs ~131 days. Hackathons: see SEO-011. Descriptions are truncated by ingestion at ~500 characters ending in "...". `updated_at` is present (ingestion refresh time).

**Implementation (event pages, `src/lib/events.ts`):** fields shown only when present (prize, location, mode for hackathons); templated, "nill", machine dumps and emoji removed from descriptions; descriptions labelled "From the organiser's listing on {platform}" with a link to the full text when truncated; "Where this listing comes from" section stating the organiser's page is authoritative and the date the listing was last updated in ContestHunt; status recomputed from event times after hydration with an explicit "ended" notice; times labelled IST (prerender) or the viewer's time zone. Listing cards are unchanged (already omit empty fields).

### CONTENT-006 — Create genuinely useful SEO content opportunities
**Audit reference:** `§8–9`
**Priority:** P2 · **Status:** COMPLETED (NOT_STARTED → IN_PROGRESS → COMPLETED 2026-11-28; research and prioritisation task — no pages created)

- [x] Identify content opportunities from real user search intent and product data.
- [x] Prioritize useful guides or explainers that help users find and participate in opportunities.
- [x] Avoid thin programmatic pages, doorway pages, and pages created only to target keyword variations.

**Acceptance criteria:** New content answers a real user need and adds value beyond the existing listings. — **Met for this task's scope** (opportunities documented and prioritised; none published without evidence).

Evidence used: BASE-001 GSC queries (`upcoming coding contests`, `upcoming hackathon`, `upcoming hackathons in india 2026`, `hackathon(s)`, `coding competitions`, `upcoming offline hackathons`), BASE-004 intent map, the 2026-11-27 API snapshot, and product features. Samples are tiny; no search volumes are assumed.

| # | Idea | Audience / problem | Intent | Proposed content | Value beyond listings | Evidence | Maintainable? | Decision |
|---|---|---|---|---|---|---|---|---|
| 1 | Platform contest pages | Users who follow one platform | "LeetCode weekly contest", "Codeforces rounds" | Delivered as SEO-013 platform pages | Next events of one platform + reviewed description | Event names in data; distinct navigational intent | Yes (data-driven) | **Done via SEO-013** |
| 2 | In-person (offline) hackathons in India | Students looking for on-site events | "upcoming offline hackathons" | A page grouping offline hackathons by state | Venue-based browsing | 1 GSC query; 17/25 offline in snapshot | Only if state can be parsed reliably (free-text addresses today) | **Deferred with SEO-015** |
| 3 | First-hackathon guide | First-time participants | "how to participate in a hackathon" | Short guide: finding events, teams, application deadlines, what to submit, linking to listings | Practical help the listings can't give | Broad `hackathon(s)` queries; app/website audience is students | Yes, evergreen — needs an author with first-hand experience and review | **Candidate (P2)**, not written now: no reliable author/source in the repo |
| 4 | Contest calendar subscription (ICS) | Competitive programmers | "coding contest calendar" | Product feature, not an article: subscribable calendar feed | Automatic calendar sync | App is named "Coding Calendar" on Play; per-event Add Calendar already exists | Needs backend support | **Candidate (product)**; backend dependency |
| 5 | Codeforces divisions / rating explainer | Beginners | informational | Explainer | Low: platforms document this themselves | No query evidence | Yes | **Rejected** (low unique value) |
| 6 | City pages, "best hackathons of 2026" lists, FAQ blocks, per-keyword variants | — | keyword variants | — | None beyond filtered listings | — | — | **Rejected** (thin/doorway/duplicate) |

No blog or CMS is needed for the candidates; #3 would be a single static page under the content-page template if an author is found.

---

---

## Phase 3 — SEO URL architecture and programmatic SEO

### SEO-013 — Create platform-specific landing pages
**Audit reference:** `SEO-002, §9`
**Priority:** P1 · **Status:** COMPLETED (NOT_STARTED → IN_PROGRESS → COMPLETED 2026-11-28; indexability, links and navigation verified, including Yukicoder and NowCoder)

- [x] Identify platforms with enough reliable contest or hackathon data to support dedicated pages.
- [x] Create stable, readable platform URLs.
- [x] Include unique platform-specific introductory content and relevant current listings.
- [x] Avoid generating thin pages for platforms with little or no useful data.
- [x] Add canonical and internal links.

**Phase 0 note (BASE-004, 2026-11-21):** Platform-specific contest and hackathon landing pages are recorded as a possible Phase 3 opportunity only. They require sufficient real event data, unique useful content, a distinct search intent, and must avoid thin, duplicate, or automatically generated doorway pages. Current GSC samples are too small to establish search volume or keyword difficulty.

**Acceptance criteria:** Each published platform page has unique value, reliable data, metadata, and a stable URL.

**Qualification:** only 9 reviewed profiles can ever get a page (CONTENT-003; Yukicoder and NowCoder added 2026-11-28). A page is **indexable** only with ≥ 3 current (upcoming or live) events at build time; otherwise it stays reachable, `noindex`, out of the sitemap and unlinked from listings. Platforms without a profile (Code360, TopCoder, HackerEarth, CS Academy, …) get no page. With the 2026-11-27 snapshot (a subset of the catalogue): indexable — `/contests/codeforces` (4), `/contests/leetcode` (3), `/contests/atcoder` (5), `/hackathons/devfolio` (20), `/hackathons/unstop` (3); noindex — `/contests/codechef` (0), `/hackathons/devpost` (2). The real set is decided by the next build.

**Page content:** breadcrumb, logo, H1 "{Platform} contests|hackathons", reviewed intro, official-site link, Live/Upcoming lists linking to event pages, update date, links to the listing page and sibling platform pages, non-affiliation note. Title "Upcoming {Platform} contests | ContestHunt" + unique meta description.

**Verification (2026-11-28, full local verification, production build):** `npm ci` (lockfile) and `npm run build` (`tsc -b && vite build && node scripts/prerender.mjs`) passed against the live API: 35 contest + 189 hackathon records; 239 pages (51 indexable, 188 noindex), 224 event pages (38 indexable), 234 JSON files, `404.html`, sitemap with 51 URLs. Full `npx eslint .`: 0 errors, 4 pre-existing `exhaustive-deps` warnings (`Contests/contests.tsx` 3612/3641, `Hackathons/hackathons.tsx` 2085/2109; not touched). Generated HTML audited (one title, one H1, exact self-canonical + og:url on indexable pages, no canonical/og:url on noindex pages, unique indexable titles and descriptions, sitemap = 51 unique `https://contesthunt.in/` URLs, no query strings, every URL matches an indexable page). Browser checks used headless Google Chrome (Playwright) against `dist/` served by a throwaway static server that mimics Vercel (file → `/index.html` → `404.html` with HTTP 404) on `localhost:5173`; no console errors, hydration errors, failed requests or horizontal overflow on the routes listed below. **Local only:** the real Vercel HTTP status codes, the live sitemap/robots, Search Console and indexing are NOT verified.

**Evidence (SEO-013):** current events at this build (not hard-coded; read from the `[prerender]` report): Codeforces 4, LeetCode 3, CodeChef 0, AtCoder 9, Yukicoder 6, NowCoder 4, Devfolio 32, Unstop 144, Devpost 10; threshold 3. All platforms ≥ 3 are indexable with a self-canonical and in the sitemap; **CodeChef (0) is noindex, has no canonical, is unlinked from the guide and absent from the sitemap.** All 9 routes returned 200 and hydrated without console errors. **Yukicoder** and **NowCoder**: correct names/titles/H1, official links `https://yukicoder.me/contests` and `https://ac.nowcoder.com/acm/contest/vip-index`, 6 and 4 real event links, non-affiliation line, present in the `/contests` guide and sitemap. Navigation: Contests → platform page (guide) and Hackathons → Devfolio, both client-side; platform page → event page; event breadcrumb "Coding contests" → `/contests` (client-side). Platforms without a profile (e.g. Code360, TopCoder, HackerEarth) get event pages but no platform page. Unknown platform segments (`/contests/nope`, `/hackathons/yukicoder`) return the branded 404.

**Production follow-up (does not block this task):** after deploy, confirm the platform pages and the sitemap on the live host. Platform eligibility changes with each build because it follows current event counts (see the rebuild-frequency owner decision). Tracked in Phase 7 (production validation).

**Update 2026-11-28 — Yukicoder and NowCoder added (profiles only):** `/contests/yukicoder` and `/contests/nowcoder` are now generated by the existing `buildSiteData()` and `platformPage.tsx` (no new route pattern, no duplicated implementation) and listed in the `/contests` "Browse contests by platform" guide when they have ≥ 1 current event. Against the live catalogue on 2026-11-28 (35 contest records): Yukicoder 6 current → indexable; NowCoder 4 current → indexable; both are in `sitemap.xml` with a self-canonical, CodeChef (0) stays `noindex`/unlinked/out of the sitemap, hackathon pages unchanged. Real `generateSite()` into a temp copy of `dist/` passed all build invariants (239 pages: 51 indexable, 188 noindex). Platforms still without a profile (Code360, TopCoder, HackerEarth, CS Academy) get no page; Code360 has 2 current events and HackerEarth 1, so none would qualify yet. Verified later the same day (see Verification above).


### SEO-014 — Create individual event detail pages
**Audit reference:** `SEO-002, SEO-012, §9`
**Priority:** P1 · **Status:** IN_PROGRESS (NOT_STARTED → IN_PROGRESS 2026-11-28; implemented and verified locally; production HTTP 404 for removed events is the remaining check)

- [x] Evaluate a stable URL structure for individual contests and hackathons.
- [x] Make event details accessible as a page, not only through a modal.
- [x] Include verified event name, organizer/platform, dates, mode/location when available, description, and source link.
- [x] Handle ended, removed, and stale events deliberately.
- [ ] Add eligible Event structured data only when the page meets the relevant requirements. *(Deliberately not added; left to SEO-007, see below.)*

**Acceptance criteria:** A valid event can be opened, shared, crawled, and understood through its own stable URL.

**API dependency:** no by-id lookup endpoint is used or assumed (none appears in the code; the API could not be inspected live). Pages are generated at build time from the full list catalogue and keyed by `id`; client navigation reads `/data/events/{type}/{id}.json`. If a by-id endpoint is added later, it could refresh a page between builds — not required.

**Implementation:** `src/pages/eventPage.tsx` at `/{type}/{platform}/{id}-{slug}`: one H1 (event name), status pill, Open on {platform} (primary), Add to Google Calendar (not for ended), Share (copies/shares the page URL), key details `<dl>` (start, end, duration, platform, mode/location/prize when present), description with attribution, source note, related events from the same platform, links to the platform page and listing. Title "{name} ({platform}) · {date} | ContestHunt", meta description from verified fields. Lifecycle as in ARCH-001. **Indexable only if** current, `is_active !== false`, and the cleaned description is ≥ 160 characters and not templated; otherwise `noindex, follow` and not in the sitemap. Snapshot run: 49 event pages, 26 indexable (mostly Devfolio and LeetCode), 23 noindex (templated AtCoder/Codeforces/Yukicoder/NowCoder/Unstop descriptions). Listing card titles link to these pages.

**Structured data:** not added. Event markup is SEO-007's decision (Phase 4); prerequisites now exist on indexable pages (name, start/end, online/offline mode, venue text, organiser URL). SEO-007 remains NOT_STARTED.

**Verification (2026-11-28, full local verification, production build):** `npm ci` (lockfile) and `npm run build` (`tsc -b && vite build && node scripts/prerender.mjs`) passed against the live API: 35 contest + 189 hackathon records; 239 pages (51 indexable, 188 noindex), 224 event pages (38 indexable), 234 JSON files, `404.html`, sitemap with 51 URLs. Full `npx eslint .`: 0 errors, 4 pre-existing `exhaustive-deps` warnings (`Contests/contests.tsx` 3612/3641, `Hackathons/hackathons.tsx` 2085/2109; not touched). Generated HTML audited (one title, one H1, exact self-canonical + og:url on indexable pages, no canonical/og:url on noindex pages, unique indexable titles and descriptions, sitemap = 51 unique `https://contesthunt.in/` URLs, no query strings, every URL matches an indexable page). Browser checks used headless Google Chrome (Playwright) against `dist/` served by a throwaway static server that mimics Vercel (file → `/index.html` → `404.html` with HTTP 404) on `localhost:5173`; no console errors, hydration errors, failed requests or horizontal overflow on the routes listed below. **Local only:** the real Vercel HTTP status codes, the live sitemap/robots, Search Console and indexing are NOT verified.

**Evidence (SEO-014):** canonical, og/twitter and description verified for an indexable contest (`/contests/leetcode/787-weekly-contest-530`) and an indexable hackathon (`/hackathons/devfolio/545-clash-of-commits`); noindex events (no description, ended) have no canonical. Direct open and refresh of a valid event URL work with no console errors. **Renamed/old slugs:** `/contests/leetcode/787-wrong-slug`, `/contests/leetcode/787` and `/hackathons/devfolio/545-old-name` are served the 404 document (HTTP 404 in the Vercel-like server) and the client then forwards to the canonical path via `/data/events/{type}/{id}.json` (final URL canonical, one H1, no errors). A bad id (`/contests/yukicoder/999999-x`) shows the branded 404 (the only failed request is the expected `/data/events/contests/999999.json` 404). Counts: 224 event pages, 38 indexable (all in the sitemap), the rest noindex.

**Remaining:** removed events (older than 30 days, or deleted) rely on the host returning HTTP 404 for a missing file; that is only emulated locally and must be confirmed on Vercel. Structured data stays with SEO-007.

**To close:** after deploy, confirm HTTP 404 for an invalid event URL and for an old renamed slug on the live host, and that `sitemap.xml` lists only the indexable event pages.

### SEO-015 — Add location or participation-mode pages only when justified
**Audit reference:** `§8–9`
**Priority:** P2 · **Status:** DEFERRED (NOT_STARTED → IN_PROGRESS → DEFERRED 2026-11-28; evidence insufficient)

- [x] Assess whether the data reliably supports useful India-focused, location-based, online, or in-person landing pages.
- [ ] Publish only pages that answer a distinct search intent with sufficient unique information. *(None qualified.)*
- [x] Avoid mass-generating near-duplicate combinations of filters.
- [ ] Ensure pages are internally linked and have correct canonical/indexation rules. *(No pages published.)*

**Acceptance criteria:** Every published location or mode page has a distinct purpose and sufficient useful content.

**Assessment (2026-11-28):**
- **India:** `/hackathons` already owns "hackathons in India" (BASE-004; H1 and title). A separate page would compete with it. **Not created.**
- **City/state:** `location` is free-text venue addresses (18/25 hackathons, 0/24 contests); there is no structured city/state field, so grouping would be guesswork. **Not created.**
- **In person (offline):** 1 GSC query ("upcoming offline hackathons"); `mode` present on 25/25 sampled hackathons but 17/25 are offline, so the page would be nearly `/hackathons` again. **Deferred.**
- **Online / hybrid:** 8/25 online, 0 hybrid; online would be a thin filtered subset without unique content. **Deferred.**

**Revisit when:** the full catalogue shows `mode` on ≥ 95% of current hackathons, an offline/online page would carry ≥ 10 current events and unique content (e.g. a reliable state field from the API for offline events), and GSC shows recurring demand. Then: one indexable page per justified intent, self-canonical, linked from `/hackathons`, no city × mode combinations.

---

### ARCH-001 — Define the public route architecture
**Audit reference:** `SEO-002, SEO-003`
**Priority:** P1 · **Status:** IN_PROGRESS (NOT_STARTED → IN_PROGRESS 2026-11-28; documented, implemented and verified locally; live HTTP 404 behaviour is the remaining check)

- [x] Document the chosen route patterns for core pages, platforms, and event details.
- [x] Keep route naming stable, readable, and consistent.
- [x] Define handling for invalid slugs and removed records.

**Acceptance criteria:** Route patterns and invalid-route behaviour are documented and consistently implemented.

**Decision:** documented in `docs/architecture/PROJECT_ARCHITECTURE.md §4` (single source; summarised in AD-14/AD-15). Patterns: `/{type}`, `/{type}/{platform}`, `/{type}/{platform}/{id}-{slug}`, `/about`, `/privacy`; identity = API `id`; lowercase ASCII slugs; self-canonical only on indexable pages; ended ≤ 30 days → noindex page, older/removed → no file → host 404; renamed slugs → 404 + client forward via `/data/events/{type}/{id}.json`; no rewrites added to `vercel.json`, so the SEO-006 404 behaviour is preserved for every new path family. API dependency verified from code only: the list endpoints with `skip`/`limit` (the browser's catalogue already uses `limit=1000` without filters); **no by-id endpoint is used** (none is referenced anywhere in the code, and it could not be checked live).

**Implementation:** `src/lib/events.ts`, `src/lib/siteData.ts`, `src/lib/platformProfiles.ts`, `src/lib/useBuildData.ts`, routes in `src/App.tsx`, `scripts/prerender.mjs` (`planSite`, invariants). Local check with real data: 62 pages generated (36 indexable), all invariants passed; malformed segments and unknown ids render the not-found page.

**Verification (2026-11-28, full local verification, production build):** `npm ci` (lockfile) and `npm run build` (`tsc -b && vite build && node scripts/prerender.mjs`) passed against the live API: 35 contest + 189 hackathon records; 239 pages (51 indexable, 188 noindex), 224 event pages (38 indexable), 234 JSON files, `404.html`, sitemap with 51 URLs. Full `npx eslint .`: 0 errors, 4 pre-existing `exhaustive-deps` warnings (`Contests/contests.tsx` 3612/3641, `Hackathons/hackathons.tsx` 2085/2109; not touched). Generated HTML audited (one title, one H1, exact self-canonical + og:url on indexable pages, no canonical/og:url on noindex pages, unique indexable titles and descriptions, sitemap = 51 unique `https://contesthunt.in/` URLs, no query strings, every URL matches an indexable page). Browser checks used headless Google Chrome (Playwright) against `dist/` served by a throwaway static server that mimics Vercel (file → `/index.html` → `404.html` with HTTP 404) on `localhost:5173`; no console errors, hydration errors, failed requests or horizontal overflow on the routes listed below. **Local only:** the real Vercel HTTP status codes, the live sitemap/robots, Search Console and indexing are NOT verified.

**Evidence (ARCH-001):** invalid URLs `/contests/nope`, `/hackathons/yukicoder`, `/contests/yukicoder/999999-x`, `/hackathons/devfolio/abc`, `/contests/yukicoder/` (trailing slash), `/Contests` and `/unknown-route` returned HTTP 404 with the branded not-found page (noindex, no canonical, one H1) in the Vercel-like server; in `vite preview` the same URLs return 200 with the SPA shell, which is a local-preview limitation, not Vercel behaviour. Renamed slugs forward as described under SEO-014. Existing valid routes (`/`, listings, `/about`, `/privacy`, platforms, events) keep working with canonical lowercase paths.

**Fixed during verification:** React hydration error #418 on every URL served from `404.html` (the single prerendered `/404` document was hydrated at other URLs such as `/contests/nope`, where the header marked Contests/Hackathons as active). `HeaderComponent` now takes an optional `noActive` prop, used by `pages/notfound.tsx`; after the fix those URLs show one title and no console errors.

**Remaining:** live HTTP 404 on Vercel for new path families, including trailing-slash handling.

**To close:** after deploy, confirm HTTP 404 for an invalid event URL, an invalid platform, a trailing-slash URL and a removed event on the live host.

---

## Phase 4 — Structured data and AI search readiness

### SEO-007 — Add structured data where eligible
**Audit reference:** `SEO-011, SEO-012`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Add Organization and WebSite structured data when the required facts are verified.
- [ ] Add WebPage or CollectionPage structured data to relevant landing pages.
- [ ] Use ItemList only when the listed items are genuinely represented in the page's crawlable content.
- [ ] Add Event structured data only for eligible, accurate, current event detail pages and in line with current search-engine guidance.
- [ ] Do not add fabricated ratings, dates, locations, FAQs, or other unsupported properties.

**Acceptance criteria:** Structured data accurately describes visible page content and passes an appropriate schema validation check.

---

## Phase 5 — Performance and Core Web Vitals

### PERF-001 — Reduce initial JavaScript and route payload
**Audit reference:** `SEO-013`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Inspect the current production build and identify the largest avoidable bundles.
- [ ] Apply route splitting and remove unnecessary initial dependencies where appropriate.
- [ ] Prioritize improvements to the first load of the homepage and core listing pages.

**Acceptance criteria:** The production bundle is measured before and after, and avoidable initial payload is reduced.

### PERF-002 — Optimize image delivery
**Audit reference:** `SEO-015`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Use appropriately sized image assets for their rendered dimensions.
- [ ] Provide explicit dimensions or aspect ratios to reduce layout shifts.
- [ ] Use modern formats and lazy loading for below-the-fold imagery where appropriate.
- [ ] Ensure fallback image paths exist and work.

**Acceptance criteria:** Images are appropriately sized, do not cause avoidable layout shifts, and have reliable fallbacks.

### PERF-003 — Reduce unnecessary runtime animation and rendering work
**Audit reference:** `SEO-014`
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Review continuous animation and canvas work for its impact on CPU, battery, and rendering.
- [ ] Pause or reduce non-essential work when it is not visible.
- [ ] Respect reduced-motion preferences.
- [ ] Keep decorative effects from delaying primary content.

**Acceptance criteria:** Non-essential visual effects do not impose avoidable runtime work or block important content.

### PERF-004 — Measure production Core Web Vitals and performance
**Audit reference:** `§7, §13`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Measure real production performance using suitable tools and representative devices.
- [ ] Record LCP, INP, CLS, and relevant diagnostics where data is available.
- [ ] Prioritize issues affecting real users and search performance.
- [ ] Do not report a metric as improved without a comparable measurement.

**Acceptance criteria:** A dated production performance record exists, with measured issues and follow-up priorities.

### ARCH-002 — Introduce a focused API/service layer
**Audit reference:** `B3–B4`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Move API request and response-normalization responsibilities out of large page components.
- [ ] Centralize endpoint configuration and shared request behaviour.
- [ ] Keep public Vite environment variables free of secrets.
- [ ] Preserve existing API contracts unless a change is required and documented.

**Acceptance criteria:** Page components consume a focused data layer instead of owning duplicated request logic.

### ARCH-003 — Separate listing-page responsibilities
**Audit reference:** `B1–B4`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Reduce the responsibility of the large contests and hackathons page components.
- [ ] Separate data loading, filtering, pagination, and presentation where it materially improves maintainability.
- [ ] Avoid a broad rewrite; refactor only what is needed for the SEO and product roadmap.

**Acceptance criteria:** Listing responsibilities are easier to maintain without changing existing user-facing behaviour unintentionally.

### ARCH-004 — Establish shared event data handling
**Audit reference:** `B5–B6, SEO-022`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Centralize shared event normalization and date/status handling.
- [ ] Preserve the source API's Unix-seconds timestamp semantics.
- [ ] Keep contest and hackathon differences explicit rather than hiding them in fragile conditionals.

**Acceptance criteria:** Shared event data rules are consistent and documented.

### ARCH-005 — Consolidate duplicated presentation logic
**Audit reference:** `§2, §7`
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Identify duplicated cards, calendar, modal, sharing, and Google Calendar behaviour.
- [ ] Extract shared components only where the interfaces are genuinely common.
- [ ] Migrate all relevant copies together when extracting a shared component.
- [ ] Preserve intentional visual differences between contest and hackathon experiences.

**Acceptance criteria:** Agreed shared behaviours have one maintainable implementation without erasing intentional differences.

### ARCH-006 — Improve data fetching and pagination efficiency
**Audit reference:** `B4, SEO-016`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Review the large master-catalogue fetch and avoid unnecessary full-catalogue downloads on every listing visit.
- [ ] Prefer server-supported filtering and pagination where available.
- [ ] Preserve search, status, platform, and mode filtering semantics.
- [ ] Avoid duplicate requests when the same data is already available.

**Acceptance criteria:** Listing pages request only the data needed for their current view wherever the API supports it.

### ARCH-007 — Add route-level loading and error handling
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Provide clear loading, empty, and error states for public listing pages.
- [ ] Ensure errors do not leave users with a blank page.
- [ ] Keep retry behaviour clear and avoid infinite request loops.

**Acceptance criteria:** Users receive a clear outcome for loading, empty data, and request failures.

### ARCH-008 — Implement route-level code splitting
**Audit reference:** `SEO-013`
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Split substantial routes and heavy features where it reduces initial page cost.
- [ ] Avoid loading page-specific libraries on routes that do not use them.
- [ ] Preserve navigation and loading experience.

**Acceptance criteria:** Non-essential route code is not unnecessarily included in the initial route bundle.

### ARCH-009 — Remove clearly unused dependencies and assets
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Confirm actual usage before removing dependencies such as unused UI or animation packages.
- [ ] Remove only confirmed unused packages and assets.
- [ ] Avoid replacing a dependency with another library unless needed and approved.

**Acceptance criteria:** Confirmed unused dependencies and assets are removed without breaking active features.

### ARCH-010 — Keep technical documentation aligned with implementation
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Update the relevant architecture documentation when route, data, rendering, or service architecture changes.
- [ ] Keep `docs/architecture/` as the shared reference for future agents.
- [ ] Do not duplicate large explanations across multiple documents.

**Acceptance criteria:** Documentation reflects implemented architecture changes and remains concise enough for agents to use without repeated codebase audits.

---

---

## Phase 6 — UX, accessibility, and design consistency

### UX-001 — Improve text contrast
**Audit reference:** `Design audit`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Review meaningful text using low-opacity white values.
- [ ] Improve readability while preserving the existing dark visual identity.
- [ ] Keep decorative or intentionally secondary elements visually subordinate.

**Acceptance criteria:** Important text is readable and meets appropriate contrast expectations.

### UX-002 — Add visible keyboard focus states
**Audit reference:** `Design audit`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Provide visible focus styling for interactive controls and links.
- [ ] Ensure focus is not hidden by custom component styling.
- [ ] Keep focus styling consistent with the existing design system.

**Acceptance criteria:** Keyboard users can identify the currently focused element throughout primary flows.

### UX-003 — Make custom dropdowns keyboard accessible
**Audit reference:** `Design audit`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Add appropriate accessible names and roles.
- [ ] Support keyboard opening, selection, and dismissal.
- [ ] Provide logical focus behaviour and selected-state announcements.

**Acceptance criteria:** Custom dropdowns can be operated without a pointer and expose their state to assistive technology.

### UX-004 — Make search controls accessible
**Audit reference:** `Design audit`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Give search inputs persistent accessible labels.
- [ ] Ensure clear buttons and result states have accessible names.
- [ ] Announce meaningful result-count changes without excessive announcements.

**Acceptance criteria:** Search controls and their state are understandable to assistive technology users.

### UX-005 — Improve modal and dialog accessibility
**Audit reference:** `Design audit`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Use appropriate dialog semantics and accessible titles.
- [ ] Move focus into the dialog when opened.
- [ ] Keep keyboard focus within the active modal.
- [ ] Support Escape dismissal where appropriate and restore focus to the trigger on close.

**Acceptance criteria:** Event dialogs can be opened, navigated, and closed accessibly using a keyboard and assistive technology.

### UX-006 — Make calendar interactions keyboard accessible
**Audit reference:** `Design audit`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Replace pointer-only interactive containers with semantic controls.
- [ ] Provide accessible names for calendar navigation and event items.
- [ ] Ensure calendar expand/collapse state is exposed.

**Acceptance criteria:** Calendar interactions work with keyboard input and expose meaningful state.

### UX-007 — Respect reduced-motion preferences
**Audit reference:** `SEO-014 + design audit`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Respect `prefers-reduced-motion` for canvas animation, Rive, Lottie, typewriter, marquee, and hover motion.
- [ ] Use motion-safe styling or equivalent conditional behaviour.
- [ ] Keep essential information available when animation is reduced or disabled.

**Acceptance criteria:** Users who request reduced motion are not exposed to unnecessary continuous or decorative animation.

### UX-008 — Improve mobile control sizing
**Audit reference:** `Design audit`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Review small calendar labels and icon-only controls on mobile.
- [ ] Increase touch targets where needed.
- [ ] Preserve compact layouts without making controls difficult to use.

**Acceptance criteria:** Primary controls remain readable and comfortably operable on narrow screens.

### UX-009 — Clarify event time and countdown behaviour
**Audit reference:** `B5–B6, SEO-022`
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Make the relevant timezone clear when displaying event dates and times.
- [ ] Ensure countdowns do not become stale while a page remains open.
- [ ] Handle missing or invalid event dates safely.

**Acceptance criteria:** Event timing is understandable and countdown displays remain accurate while active.

### UX-010 — Improve filter state and dead-end journeys
**Audit reference:** `A11–A12, C7`
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Decide which search, filter, and calendar states should be shareable through the URL.
- [ ] Preserve useful state on refresh and browser navigation where appropriate.
- [ ] Provide a useful next action for empty states, especially bug-bounty discovery.
- [ ] Ensure contact and other calls to action provide clear feedback when an action cannot be completed.

**Acceptance criteria:** Important discovery states are understandable, shareable where appropriate, and do not leave users at dead ends.

---

### DESIGN-001 — Use the existing design-system documentation
**Audit reference:** `Design audit`
**Priority:** P1 · **Status:** NOT_STARTED

- [ ] Treat `docs/design-system/AI_DESIGN_GUIDE.md` and `docs/design-system/DESIGN_SYSTEM.md` as the design references.
- [ ] Preserve the established dark visual identity and purple brand accent.
- [ ] Do not introduce new UI libraries or unrelated visual themes without approval.

**Acceptance criteria:** New and modified UI follows the documented ContestHunt design direction.

### DESIGN-002 — Consolidate design tokens
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Align repeated brand colours, typography, spacing, radius, and elevation values with documented tokens.
- [ ] Avoid introducing new one-off values without a reason.
- [ ] Keep status colours semantically consistent.

**Acceptance criteria:** Shared visual values use the documented token system where practical.

### DESIGN-003 — Standardize page and component spacing
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Align page widths, section spacing, and responsive padding across core routes.
- [ ] Preserve intentional differences documented in page templates.
- [ ] Avoid unrelated visual redesign while SEO-critical work is pending.

**Acceptance criteria:** Core pages feel consistent while respecting their documented templates.

### DESIGN-004 — Standardize cards, badges, and calls to action
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Align shared card structure and status badge behaviour.
- [ ] Standardize primary and secondary CTA treatments.
- [ ] Preserve platform-specific identity where it is meaningful and documented.

**Acceptance criteria:** Repeated components have consistent interaction and styling rules.

### DESIGN-005 — Validate responsive layouts against documented breakpoints
**Priority:** P2 · **Status:** NOT_STARTED

- [ ] Use `docs/design-system/RESPONSIVE_DESIGN.md` as the reference.
- [ ] Review core pages at the documented mobile, tablet, desktop, and wide-screen sizes.
- [ ] Fix overflow, clipping, and unusable controls without broad redesign.

**Acceptance criteria:** Core page layouts remain usable across the documented viewport range.

---

---

## Phase 7 — Production validation and SEO growth

### SEO-016 — Verify indexing after SEO releases
**Audit reference:** `SEO-023, §13`
**Priority:** P0 · **Status:** NOT_STARTED

- [ ] Submit or refresh the sitemap in Google Search Console when appropriate.
- [ ] Inspect representative URLs after deployment.
- [ ] Confirm canonical selection, indexability, rendered content, and crawl errors.
- [ ] Record observed indexing changes without assuming that submission guarantees indexing.

**Acceptance criteria:** Important released URLs have been checked in search-console tooling where access is available.

### SEO-017 — Review organic search performance and refine priorities
**Audit reference:** `SEO-023, BASE-001`
**Priority:** P0 · **Status:** NOT_STARTED

- [ ] Compare query impressions, clicks, CTR, average position, and landing-page performance against the baseline.
- [ ] Identify pages and queries gaining or losing visibility.
- [ ] Improve pages based on observed search intent and performance data.
- [ ] Reprioritize the backlog based on evidence, not assumptions.

**Acceptance criteria:** Each review records observed outcomes and the next SEO actions; no ranking guarantees are made.

---

## Global Definition of Done

A task may be marked `COMPLETED` only when all applicable conditions are met:

- [ ] The stated task scope has been implemented.
- [ ] Its acceptance criteria are satisfied.
- [ ] Existing documented product, architecture, and design constraints are respected.
- [ ] The relevant behaviour has been checked without creating test cases or running broad test suites.
- [ ] SEO-critical changes have been checked for crawlability, indexability, metadata, canonical behaviour, and useful content as applicable.
- [ ] Relevant documentation has been updated.
- [ ] No unsupported claims are made about production performance, indexing, traffic, or rankings.

## Progress summary

Update this table after each implementation session.

| Phase | Total tasks | Completed | In progress | Blocked | Deferred |
|---|---:|---:|---:|---:|---:|
| Phase 0 — SEO baseline and audit mapping | 4 | 4 | 0 | 0 | 0 |
| Phase 1 — Critical technical SEO | 7 | 7 | 0 | 0 | 0 |
| Phase 2 — On-page SEO and content | 10 | 9 | 1 | 0 | 0 |
| Phase 3 — SEO URL architecture and programmatic SEO | 4 | 1 | 2 | 0 | 1 |
| Phase 4 — Structured data and AI search readiness | 1 | 0 | 0 | 0 | 0 |
| Phase 5 — Performance and Core Web Vitals | 13 | 0 | 0 | 0 | 0 |
| Phase 6 — UX, accessibility, and design consistency | 15 | 0 | 0 | 0 | 0 |
| Phase 7 — Production validation and SEO growth | 2 | 0 | 0 | 0 | 0 |
| **Total** | **56** | **21** | **3** | **0** | **1** |

## Implementation log

Add one concise entry after each work session.

| Date | Agent / session | Task IDs changed | Summary | Follow-up / blockers |
|---|---|---|---|---|
| YYYY-MM-DD | AI agent | — | Initial checklist created; no implementation implied | — |
| 2026-11-21 | AI agent (documentation only) | BASE-001, BASE-002, BASE-003, BASE-004 | Phase 0 findings recorded; no code, deployment, Cloudflare, or Vercel changes made. GSC baseline captured (property `contesthunt.in`; two indexing exclusions recorded). Sitemap success and four discovered URLs confirmed. Production HTTP status checks completed for the four known routes (all 200). Unknown URL `/seo-check-404-test` confirmed to return HTTP 200 with a blank page (soft-404; handed off to SEO-006, not fixed). www/non-www behaviour observed; host consistency flagged for investigation. GA4 absence documented as a future configuration action. Search-intent mapping confirmed, including running/ongoing/live keyword variations. Initial HTML metadata checks (title, canonical, robots meta, H1) still pending. | BASE-002 remains IN_PROGRESS pending initial HTML metadata checks for the four valid routes; Phase 0 cannot be closed until then. Fix for the soft-404 belongs to SEO-006 (NOT_STARTED). |
| 2026-11-21 | AI agent (documentation only) | BASE-002; Progress summary; SEO-006 note; Phase 1 host follow-up added | Recorded user-verified production findings (both hosts HTTP 200 without redirect; duplicate initial HTML; generic title, no canonical/meta description/robots meta/H1; empty React root; no `X-Robots-Tag` on three inspected URLs; soft 404). Compared against `vercel.json` (single catch-all rewrite `/(.*)` → `/`; no redirects, headers or trailingSlash) and `index.html` (matches production shell; also contains `og:site_name` and `WebSite` JSON-LD not recorded in the audit) and `docs/seo/SEO_AUDIT.md` (already documents CSR shell, client-side metadata, no H1, soft 404; host redirects were only hypothesised). Only these four files were inspected; no repository-wide audit. BASE-002 marked COMPLETED; Phase 0 now 4/4. No application code, `vercel.json`, `index.html`, Cloudflare, Vercel, DNS or deployment changes; no tests created. | NOT VERIFIED: headers/`X-Robots-Tag` for `/contests`, `/hackathons`, apex `/bug-bounties`, unknown route; direct initial-HTML observation of `/contests` and `/hackathons`; production presence of `og:site_name`/JSON-LD; Vercel/DNS/Cloudflare settings; the earlier reported `www` → apex `/bug-bounties` redirect conflicts with the later no-redirect finding and is unreconciled. Follow-ups, all unimplemented: Phase 1 canonical host consolidation; SEO-006 (soft 404, NOT_STARTED); SEO-001/002/003. |
| 2026-11-20 | AI agent (evaluation only) | SEO-001 (note only; status unchanged) | Read checklist, SEO-001 audit row, architecture docs, `vite.config.ts`, `vercel.json`, `index.html`, `App.tsx`, `SEO.tsx`, pages and the contests list component's data flow. Ran a throwaway SSR probe (removed afterwards) and a live API check. Compared build-time prerender vs React Router framework mode vs runtime SSR and recorded the recommendation (build-time prerender). No application code, config, Vercel, Cloudflare or DNS changes. `npm ci` was run locally to install dependencies. | Awaiting approval on the freshness/rebuild mechanism and the `vercel.json` rewrite change before implementation. |
| 2026-11-20 | AI agent (implementation) | SEO-001 | Implemented build-time prerendering. Created `scripts/prerender.mjs`, `src/entry-server.tsx`, `src/lib/prerender.ts`. Modified `package.json` (build runs `tsc -b && vite build && node scripts/prerender.mjs`), `vercel.json` (catch-all rewrite now `/_shell.html`), `src/App.tsx`, `src/main.tsx` (`hydrateRoot` when the root has children), and the four data components (seeded from an embedded API snapshot). Verified locally against the live API: `/`, `/contests`, `/hackathons`, `/bug-bounties` contain real content, one `<title>`, description, absolute `https://contesthunt.in/…` canonical and og/twitter tags in initial HTML; 20 real cards on `/`, `/contests`, `/hackathons`; no hydration-mismatch errors; client navigation, search filter and unknown-URL shell fallback work; no `VITE_*` values or API host in generated HTML. `tsc -b` passes; ESLint 0 errors. No tests created; no Cloudflare, DNS or Vercel dashboard changes. | NOT VERIFIED: Vercel preview deployment; `VITE_*` env vars available at Vercel build time; Vercel build command/output dir; `/contests/` trailing-slash behaviour on Vercel. Known limitations: snapshot is as fresh as the last (manual) deploy; build fails if the API is down; unknown URLs remain soft 404s (SEO-006); no `<h1>` on `/contests` and `/hackathons` (SEO-003). Untouched follow-ups: SEO-002, SEO-003, SEO-006, SEO-012, www→apex redirect. |
| 2026-11-20 | AI agent (bugfix) | SEO-001 follow-up (feed resilience) | Fixed feed error handling in `src/components/Contests/contests.tsx` and `src/components/Hackathons/hackathons.tsx`. When live API refresh fails (such as on unlisted preview ports or network failure), existing prerendered / cached cards remain visible and fatal error state is only set when no contest/hackathon data exists. Rebuilt and verified with `npm run build` and `npm run lint`. | Calendar fallback remains functional; CORS on port 4173 isolated to preview port. SEO-001 remains COMPLETED. |
| 2026-11-27 | AI agent (implementation) | SEO-002 | Verified generated metadata for `/`, `/contests`, `/hackathons`, `/bug-bounties`; SEO-001 output already had one title/description/canonical per route. Edited only `src/components/SEO.tsx`: refined titles/descriptions per BASE-004 intent (running/ongoing, Codeforces, India, modest bug-bounty wording) and added `og:image`, `og:image:alt`, `twitter:title`, `twitter:description`, `twitter:image`, `twitter:image:alt`. `npm run build` passes; four HTML files and local headless-Chrome hydration/client-navigation checked, no duplicates. No tests created; no infra changes. | NOT VERIFIED: production deploy, social-scraper previews. Limitation: only 512×512 logo available as social image. Untouched: SEO-003, SEO-004, SEO-006, SEO-012, www→apex redirect. |
| 2026-11-27 | AI agent (implementation) | SEO-003 | Added visible H1 to `/contests`, `/hackathons`, `/bug-bounties` (restored the commented bug-bounty heading as H1); `/` keeps its hero H1. Wrapped page content in `<main>` in the four `src/pages/*` files; made the homepage contact block a `<section>` (was `<footer>`); the page-level list/calendar `<main>` on `/contests` and `/hackathons` became a `<section>`. Re-levelled headings (list titles and calendar label H2, card titles H3 on the listing pages; homepage stat numbers H3→`<p>`). Added `aria-labelledby`/`aria-label` to sections, `<nav>` ("Main"), calendar `<aside>`, search inputs and contact textarea; card Visit/Share buttons now include the item name; `aria-current="page"` on desktop nav. Listing-page panel heights reduced by the H1 height (`calc(100vh-324px)`/`-304px`/`-294px`) so layout and first-viewport fit are unchanged. `tsc -b` and `npm run build` pass; ESLint 0 errors (4 pre-existing warnings). Four generated HTML files each have 1 H1/1 `main`; headless Chrome shows same structure after hydration, no hydration warnings, client-side navigation works, no horizontal overflow at 1440 and 390 px. No metadata (`SEO.tsx`), routing, prerender, API, sitemap, robots or Vercel changes; no tests created. | NOT VERIFIED: production deploy; real screen-reader/Lighthouse run; screenshots could not be viewed (layout checked via DOM geometry only). Untouched: SEO-004, SEO-006, SEO-012, www→apex redirect. |
| 2026-11-27 | AI agent (implementation) | SEO-004 | Inspected `public/sitemap.xml` (static, 4 canonical HTTPS URLs, no lastmod) and `dist/sitemap.xml` (identical copy). Content was already correct; the confirmed gap was the hand-maintained generation. Removed `public/sitemap.xml`; `scripts/prerender.mjs` now generates `dist/sitemap.xml` from its `ROUTES` list in `npm run build`, with build-time checks for duplicates/host/scheme/query. No `lastmod` (no reliable source). Updated architecture docs references. `npm run build` passes; XML parsed, 4 unique URLs, each matching a prerendered route's canonical, none `noindex`. `/bug-bounties` still included (SEO-012 owns the decision). No robots, vercel, metadata or tests changes. | NOT VERIFIED: production deploy, live sitemap URL, GSC acceptance. Untouched: SEO-005, SEO-006, SEO-012, www→apex redirect. |
| 2026-11-27 | AI agent (verification) | SEO-005 | Inspected `public/robots.txt`, `dist/robots.txt` (identical after `npm run build`), `vercel.json`, `index.html`, `src/`, `scripts/prerender.mjs` and the five generated HTML files for robots/noindex/X-Robots-Tag directives; none found. robots.txt allows all crawlers, blocks nothing, and lists `Sitemap: https://contesthunt.in/sitemap.xml`; the four public routes and rendering assets are crawlable. No confirmed gap, so no source change; only this checklist was edited. No tests created. | NOT VERIFIED: live robots.txt, live headers/`X-Robots-Tag` (dashboard-level config), GSC/Bing. Untouched: SEO-006, SEO-012, www→apex redirect. |
| 2026-11-27 | AI agent (implementation) | SEO-006 | Confirmed cause: the catch-all rewrite in `vercel.json` returned the SPA shell with 200. Added `*` route and `src/pages/notfound.tsx` (noindex, no canonical, links to the four sections); `scripts/prerender.mjs` now writes `dist/404.html` (build fails if it has a canonical or lacks noindex) and still writes `dist/_shell.html` unchanged as an artifact; removed the rewrite from `vercel.json` (now `{}`); made the four routes `caseSensitive`; updated five architecture docs. `npm run build` passes, lint 0 errors. Local static server (file else `404.html`/404): four valid routes 200, unknown and slug-style URLs 404 with the not-found page; headless Chrome hydration and client-side navigation checked. No metadata, sitemap, robots, API, www redirect or test changes. | NOT VERIFIED on Vercel: actual 404 status, trailing-slash handling, headers, GSC. Untouched: SEO-012, www→apex redirect. |
| 2026-11-27 | AI agent (implementation) | SEO-008 | Audited internal links (header already had four crawlable `<Link>`s; footer had none; homepage "See All" were plain `<a>` with generic text and full reloads; no homepage body link to `/bug-bounties`; `/bug-bounties` was a dead end). Added a footer `<nav>` with the four routes; converted homepage "See All" to router `<Link>`s with descriptive text; added a homepage link to `/bug-bounties` and contextual `/contests` + `/hackathons` links on the bug-bounties page. `npm run build` passes, ESLint clean on changed files; build HTML checked for expected canonical lowercase hrefs; headless Chrome confirmed hydration and no-reload client navigation. No metadata, sitemap, robots, routes, prerender or Vercel changes; no tests created. | NOT VERIFIED: live crawl/GSC. No platform/category/event pages exist, so no links to them were added. Untouched: SEO-009, SEO-012, www→apex redirect. |
| 2026-11-27 | AI agent (implementation) | SEO-009 | Inspected the homepage components, `SEO.tsx` and the prerender flow. Found an H1 that covered only coding contests, a client-only typewriter line (not in prerendered HTML, "real-time" unsupported), no explanation of what ContestHunt is, and an unsupported "Trending Hackathons" heading. New H1 "Discover Upcoming Coding Contests and Hackathons"; static hero paragraph; CTAs to `/contests` and `/hackathons`; new compact "What is ContestHunt?" section (`about.tsx`: what you can discover, who it is for, why use it, with internal links); "Trending Hackathons" → "Upcoming and Live Hackathons". Title, description, canonical, sitemap, robots, routes and prerender script untouched. `npm run build` passes; `dist/index.html` has one H1 and the new copy; headless Chrome after hydration still has one H1 and one canonical; ESLint clean on changed files. No tests created. | NOT VERIFIED: production deploy, GSC/rankings. Untouched: "Our Impact" stats (CONTENT-001), "Platforms Covered" copy, SEO-010/011/012, www→apex redirect. `typewriter-effect` is no longer imported but remains in `package.json`. |
| 2026-11-27 | AI agent (implementation) | SEO-009 (follow-up, UI only) | Homepage presentation refinement with no SEO scope change. Added shared section/heading/button classes (`homepage/ui.ts`); quieter hero actions (two Browse CTAs prominent, Android/iOS secondary); editorial "What is ContestHunt?" layout with the same text and links; consistent section shells, hairline cards and focus states; header/drawer/footer polish with 44px targets; `prefers-reduced-motion` honoured (Squares, marquee, CountUp). H1 text, metadata, routes, sitemap, robots, prerender and data fetching unchanged. `npm run build` passes; ESLint clean; DOM-geometry check at 375/400/768/1024/1440 showed no horizontal overflow, one H1, Rive canvas only at ≥1024px, and working client-side nav. No tests created. | NOT VERIFIED: pixel-level visuals (no screenshots), production. "Our Impact" values are still hard-coded and unverified (CONTENT-001). |
| 2026-11-28 | AI agent (UI/product redesign; no SEO task) | None (SEO-009 stays COMPLETED; counts unchanged) | Homepage rebuilt as a product story: hero (same H1, shorter static intro, primary `/contests` CTA, secondary Google Play CTA, hackathons link, iOS coming soon) → Android app showcase with three real app screenshots → How it works (Discover / Keep track / Take part, real screenshot crops) → web discovery links to `/contests`, `/hackathons`, modest `/bug-bounties` link → static platform logo grid with non-affiliation note (marquee removed) → closing CTA with one-line contact email. Removed from the homepage composition only (files kept): contest and hackathon feed previews, "What is ContestHunt?", "Our Impact" (unverified numbers, CONTENT-001), bug-bounty empty state, contact form. Added `appShowcase.tsx`, `howItWorks.tsx`, `webDiscovery.tsx`, `closingCta.tsx`, `phoneFrame.tsx`, `icons.tsx`, `useReveal.ts`, `public/app-screens/*.webp` (6); edited `homepage.tsx`, `landingComponent.tsx` (text/CTAs only; Rive layer untouched), `platforms.tsx`, `ui.ts` (`PLAY_STORE_URL` = existing URL), `index.css`. SEO preserved: one H1, `SEO.tsx`/canonical/title/description, routes, sitemap, robots, prerender script untouched; all section copy is static and prerendered; headings H1 → H2 → H3; crawlable router links to all three listing routes. Verification: TypeScript transpile of changed files had no syntax diagnostics; server-render of the homepage produced exactly one `<h1>`; headless Chromium on that static render at 375/400/768/1024/1280/1440 showed no horizontal overflow and all screenshots at 720×1606 natural size with intact ratio. | `npm run build` and ESLint were **not run** (dependencies could not be installed in the working environment); run both before deploying. The Rive character and Squares background were not rendered in the static preview, so the desktop hero composition with the character still needs a real-browser check. `prerender.mjs` still fetches the four `*-home-*` snapshot keys although the homepage no longer uses them (harmless; optional cleanup). |
| 2026-11-28 | AI agent (Phase 2 + Phase 3 implementation, footer redesign) | SEO-010, SEO-011, SEO-012, CONTENT-002, CONTENT-003, CONTENT-004, CONTENT-005, ARCH-001, SEO-013, SEO-014 → IN_PROGRESS (implemented, pending build verification); CONTENT-001, CONTENT-006 → COMPLETED; SEO-015 → DEFERRED; SEO-009 and SEO-007 unchanged | Read checklist, SEO_AUDIT, architecture and design docs; inspected only the relevant source. **Added** `src/lib/{events,platformProfiles,siteData,seoPages,useBuildData}.ts`, `src/components/shared/{ListingGuide,eventUi}.tsx`, `src/pages/{about,privacy,platformPage,eventPage}.tsx`. **Modified** `src/App.tsx` (new routes; 404-document handling), `src/entry-server.tsx` (exports `buildSiteData`, `STATIC_PAGES`), `src/lib/prerender.ts` (`getBuildData`), `src/components/SEO.tsx` (`PageMeta`, noindex support; map moved to `lib/seoPages.ts`), `scripts/prerender.mjs` (full catalogues, data-driven routes, per-route snapshots, `/data/*.json`, sitemap from rendered indexable pages, stricter invariants, home preview fetches removed), `components/Contests/contests.tsx` + `components/Hackathons/hackathons.tsx` (lead, guide, card-title links only), `components/homepage/{footer,header,ui,closingCta}.tsx`, `pages/notfound.tsx` (About link, renamed-event forward), `public/app-screens/explore.webp` (screenshot without the unverified "20+ platforms" banner). **Deleted** `components/homepage/stats.tsx`. Footer redesigned site-wide ("Made in India. Powered by Miraidyo."). Docs: this checklist (tasks, intent-map update, progress), `architecture/{PROJECT_ARCHITECTURE,ARCHITECTURE_DECISIONS,AI_AGENT_GUIDE,DEVELOPER_REFERENCE,FILE_STRUCTURE,FEATURE_FILE_MAPPING}.md`, `design-system/{DESIGN_SYSTEM (§10),COMPONENT_CATALOG,PAGE_TEMPLATES,RESPONSIVE_DESIGN,AI_DESIGN_GUIDE}.md`. Local evidence: strict TS check of changed code clean (type shims); real `generateSite()` on the 2026-11-27 API snapshot → 62 pages (36 indexable, 26 noindex), 49 event pages (26 indexable), 7 platform pages (5 indexable), sitemap 36 URLs, all invariants passed; no horizontal overflow at 375–1440 px on 11 pages. | **`npm run build` and ESLint not run** (registry HTTP 403; no `node_modules`); live API unreachable from the environment (HTTP 403). Client hydration/navigation and `/data` fallbacks not executed. Production HTTP 404 for new path families, Search Console and indexing not observed. Terms of Service needs an owner decision (CONTENT-004). Scheduled rebuilds (freshness of event pages) still an owner decision. `/data/*.json` is crawlable but unlinked; add `Disallow: /data/` only if it gets indexed. |
| 2026-11-28 | AI agent (platform profiles) | CONTENT-003, SEO-013 (both stay IN_PROGRESS; no status change; no unrelated task touched) | Inspected `ListingGuide`, `buildSiteData`, `platformProfiles.ts`, `platformPage.tsx`, `events.ts` and the live contest catalogue. Finding: the "Browse contests by platform" list was not hardcoded; it is `index.platforms.contests` (from `PLATFORM_PROFILES`) filtered to `count > 0`, so it showed only profiled platforms with current events. **Modified** `src/lib/platformProfiles.ts`: added reviewed contest profiles `yukicoder` and `nowcoder` (no change to routes, `siteData.ts`, `ListingGuide`, `platformPage.tsx`, the hackathon profiles or the Codeforces/LeetCode/CodeChef/AtCoder profiles). **Docs:** this checklist (CONTENT-003 and SEO-013 notes, intent-map row), `architecture/PROJECT_ARCHITECTURE.md` (profile list). Sources: `yukicoder.me`, `yukicoder.me/contests`, `ac.nowcoder.com` (first-party home pages). Evidence (live catalogue, 35 contest records, 2026-11-28): `buildSiteData()` returned 6 contest platform entries incl. `/contests/yukicoder` (6 current, indexable) and `/contests/nowcoder` (4 current, indexable); real `generateSite()` into a temp copy of `dist/` (not the committed `dist/`) → 239 pages (51 indexable, 188 noindex), 224 event pages (38 indexable), all build invariants passed; both pages have one title, self-canonical and no robots tag, are in `sitemap.xml`, and appear in the `/contests` guide ("Yukicoder contests", "NowCoder contests"); `/contests/codechef` (0 current) stays `noindex`, out of the sitemap and out of the guide; hackathon guide unchanged (Devfolio, Unstop, Devpost); intro, listing, meta description, slug, name and apiNames unique across all 9 profiles; `tsc -p tsconfig.app.json --noEmit` and ESLint on `platformProfiles.ts` clean. | `npm run build` as a whole (tsc -b + vite build + prerender into `dist/`) not run; hydration and client navigation not exercised; visual/mobile layout not re-checked (no layout code changed; screenshots could not be viewed); production deploy, HTTP statuses and Search Console not observed. Page copy was written from the platforms' Japanese/Chinese home pages (no first-party English about page found) and is limited to what those pages state. Indexability of both pages depends on live data at each build (≥ 3 current events). |
| 2026-11-28 | AI agent (Phase 2/3 verification) | SEO-010, SEO-011, SEO-012, CONTENT-002, CONTENT-003, CONTENT-005, SEO-013 → COMPLETED; CONTENT-004, SEO-014, ARCH-001 stay IN_PROGRESS; SEO-015 DEFERRED unchanged; nothing outside scope changed | `npm ci` and full `npm run build` passed against the live API (35 contest + 189 hackathon records; 239 pages, 51 indexable; 224 event pages, 38 indexable; sitemap 51 URLs). Full ESLint: 2 errors found and fixed, 4 pre-existing warnings left. **Fixes:** (1) `src/lib/events.ts` emoji regex rewritten without a character class (`no-misleading-character-class`, same behaviour); (2) `src/components/homepage/header.tsx` new optional `noActive` prop and `src/pages/notfound.tsx` uses it, fixing hydration error #418 on all URLs served from `404.html`; (3) `src/lib/platformProfiles.ts` wording corrected where first-party sources did not support it (CodeChef, Unstop, AtCoder, Codeforces, LeetCode, Devfolio, Devpost). Generated HTML and sitemap audited; Yukicoder and NowCoder verified (indexable, in sitemap and guide); CodeChef noindex and excluded. Headless Chrome on a Vercel-like static server: all core, platform and sample event routes hydrate without console errors; navigation flows (Home→Contests, Contests→platform→event, breadcrumb→listing, Hackathons→platform→event, About→Contact, footer links) are client-side; renamed slugs forward; invalid URLs show the branded 404 (HTTP 404 in the emulator). Share, Calendar and original-event links checked. Privacy claims re-checked against network/storage behaviour. Temporary scripts were kept in `/tmp`; no test files created. | **Not verified (production-only):** real Vercel HTTP 404 status and trailing-slash behaviour, live sitemap/robots, Search Console, Vercel Analytics, Codeforces/LeetCode first-party pages (Cloudflare 403). **Owner decisions:** Terms of Service (CONTENT-004); rebuild/deploy-hook frequency (snapshot freshness). The `vite preview` process the user had on port 5173 was stopped during testing; restart it with `npm run preview`. |


## Project guardrails

- SEO outcomes matter more than cosmetic code cleanup.
- Do not create thin pages just to increase the number of indexed URLs.
- Do not keyword-stuff titles, headings, descriptions, or body content.
- Do not fabricate event details, platform facts, statistics, testimonials, or structured data.
- Do not expose API keys, service-role keys, or other secrets in client-side code.
- Keep existing ContestHunt branding and documented design-system constraints.
- Prefer incremental, reversible changes over unnecessary framework migrations or rewrites.
- Do not mark a task complete based only on code being changed; use its acceptance criteria.
- Search rankings are not guaranteed. Measure and iterate using real search data.
