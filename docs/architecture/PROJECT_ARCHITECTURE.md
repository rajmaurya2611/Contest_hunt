# ContestHunt — Project Architecture

> Primary architectural overview for developers and AI coding agents.
> Source of truth: the repository export `Contest_hunt-main` (November 2026).
> Related docs: [FILE_STRUCTURE.md](./FILE_STRUCTURE.md) · [FEATURE_FILE_MAPPING.md](./FEATURE_FILE_MAPPING.md) · [AI_AGENT_GUIDE.md](./AI_AGENT_GUIDE.md) · [DEVELOPER_REFERENCE.md](./DEVELOPER_REFERENCE.md) · [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md) · SEO audit: [../seo/SEO_AUDIT.md](../seo/SEO_AUDIT.md)

**Verification legend.** *(unverified)* means the repository export flattened that file's JSX/HTML markup, so the detail couldn't be confirmed from source.

---

## 1. Technology stack (from `package.json`)

| Layer | Package | Declared version |
|---|---|---|
| UI | `react`, `react-dom` | ^19.1.0 |
| Routing | `react-router-dom` (library/declarative mode) | ^7.6.3 |
| Head/meta | `react-helmet-async` | ^3.0.0 |
| Build | `vite` + `@vitejs/plugin-react` | ^7.0.0 / ^4.5.2 |
| Language | `typescript` (strict) | ~5.8.3 |
| Styling | `tailwindcss` + `postcss` + `autoprefixer` | ^3.4.17 / ^8.5.6 / ^10.4.21 |
| UI kit | `antd` (only `Drawer` used) + `@ant-design/icons` (transitive dependency, imported directly) | ^5.26.3 |
| Animation | `@rive-app/react-canvas`, `@rive-app/react-webgl2`, `@lottiefiles/dotlottie-react`, `typewriter-effect` | ^4.27.2, ^4.27.2, ^0.19.0, ^2.22.0 |
| Unused dependency | `@splinetool/react-spline` (no import found in `src/`) | ^4.0.0 |
| Analytics | `@vercel/analytics` | ^2.0.1 |
| Lint | `eslint` 9 flat config, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | ^9.29.0 |
| Tests | **None** (no framework, no test files, no `test` script) | — |
| Hosting | Vercel (`vercel.json`, `@vercel/analytics`) | — |

The app is **not** Next.js. Several components begin with `"use client"`. Vite ignores this Next.js directive; it's a leftover with no effect.

---

## 2. Architecture at a glance

- **Type:** a single-page app with build-time prerendering of every public route — 6 static routes plus data-driven platform and event pages (`scripts/prerender.mjs`, `src/entry-server.tsx`; see §4). The browser hydrates the prerendered HTML. There's no runtime SSR.
- **Shape:** thin page files that compose `HeaderComponent` + one feature section + `Footer`.
- **Data:** each feature component calls an external REST API directly with `fetch`. There's no service layer, API client, global store, React Query, or Context (apart from `HelmetProvider`).
- **State:** local `useState`/`useRef`/`useMemo` only.
- **Styling:** Tailwind utility classes inline in TSX, a dark theme with a purple accent, plus one plain CSS file.

```text
index.html ──► src/main.tsx ──► <StrictMode><App/>
                                   │
src/App.tsx: <HelmetProvider>
               <BrowserRouter>
                 <SEO/>                      (per-route <head> via Helmet)
                 <Routes>
                   /              → pages/homepage.tsx   (Homepage)
                   /contests      → pages/contests.tsx   (default "Contestpage")
                   /hackathons    → pages/hackathons.tsx (default "Contestpage")
                   /bug-bounties  → pages/bugbounty.tsx  (BugBountyPage, noindex)
                   /about, /privacy → pages/about.tsx, pages/privacy.tsx
                   /{type}/:platformSlug            → pages/platformPage.tsx
                   /{type}/:platformSlug/:eventSlug → pages/eventPage.tsx
                   *              → pages/notfound.tsx
                 </Routes>
                 <Analytics/>               (Vercel)
               </BrowserRouter>
             </HelmetProvider>
```

---

## 3. Entry and initialization

| Step | File | What happens |
|---|---|---|
| HTML shell | `index.html` | Static title "ContestHunt \| Coding Contests, Hackathons & Bug Bounties" and a `#root` mount point. The rest of `<head>` is *(unverified)* |
| Bootstrap | `src/main.tsx` | Imports `./index.css` (Tailwind) and calls `createRoot(#root).render(<StrictMode><App/></StrictMode>)` |
| Providers | `src/App.tsx` | `HelmetProvider` → `BrowserRouter` → `SEO` + `Routes` + `Analytics` |
| Theme | — | No theme provider. The dark theme is hard-coded with Tailwind classes. The antd `Drawer` is styled with inline `styles` props in `header.tsx` |
| Global config | `import.meta.env.VITE_CONTESTS_API_URL`, `VITE_HACKATHONS_API_URL` | Read inside the components that use them. There's no central config module |

> StrictMode runs effects twice in development, so expect duplicate API calls in dev. Every fetch uses an `AbortController`, so the duplicate requests are cancelled correctly.

---

## 4. Routing and public URL architecture (ARCH-001, 2026-11-28)

Static routes plus two data-driven route families. Every public page is prerendered at build time; the host serves files only (no rewrites), so a URL exists **only if the build wrote a file for it**.

| URL pattern | Page file | Data | Indexable | In sitemap |
|---|---|---|---|---|
| `/` | `pages/homepage.tsx` | static | Yes | Yes |
| `/contests` | `pages/contests.tsx` → `components/Contests/contests.tsx` | Contests API feed + catalogue; `site-index` seed | Yes | Yes |
| `/hackathons` | `pages/hackathons.tsx` → `components/Hackathons/hackathons.tsx` | Hackathons API feed + catalogue; `site-index` seed | Yes | Yes |
| `/about`, `/privacy` | `pages/about.tsx`, `pages/privacy.tsx` | static | Yes | Yes |
| `/bug-bounties` | `pages/bugbounty.tsx` | static empty state | **No** (`noindex, follow`, no canonical; SEO-012) | No |
| `/{type}/{platform}` | `pages/platformPage.tsx` | build payload (`route-data`) | Only with ≥ 3 current events (`PLATFORM_MIN_CURRENT_EVENTS`) | Only if indexable |
| `/{type}/{platform}/{id}-{slug}` | `pages/eventPage.tsx` | build payload (`route-data`) | Only if current **and** has a substantive description (≥ 160 chars, not templated) | Only if indexable |
| anything else | `pages/notfound.tsx` | — | No (`noindex`) | No — served as `dist/404.html` with HTTP 404 |

`{type}` is `contests` or `hackathons`. Rules live in `src/lib/events.ts` (slugs, status, quality gates), `src/lib/platformProfiles.ts` (which platforms may have a page) and `src/lib/siteData.ts` (`buildSiteData`, the single place that decides which pages exist).

### 4.1 URL and identifier rules

- **Identity = API `id`.** Event URLs are `/{type}/{platform-slug}/{id}-{name-slug}`. The numeric id is the key; slugs are descriptive. Ids are unique per type in the API sample; a path collision is skipped, never published twice.
- **Slugs:** lowercase ASCII, NFKD-normalised, non-alphanumerics → `-`, max 60 chars on a word boundary. Names with no Latin characters fall back to `contest` / `hackathon` (e.g. `/contests/nowcoder/955-2026-ccpc`). Platform slug = slug of `platform_name`.
- **Canonical:** `https://contesthunt.in` + the generated path, lowercase, no trailing slash. Indexable pages have exactly one self-canonical; noindex pages have none (the prerender fails the build otherwise).
- **Renamed events / wrong platform segment:** the old URL has no file → HTTP 404 page. On the client, `pages/notfound.tsx` reads the id, fetches `/data/events/{type}/{id}.json` and forwards to the current canonical path; during client navigation `pages/eventPage.tsx` does the same with `navigate(..., { replace: true })`. Crawlers keep the 404 for the old URL.
- **Invalid ids/slugs:** malformed segments (`parseEventSegment`) and unknown ids render the not-found page; no unrelated record is ever shown.
- **Lifecycle:** upcoming and live events get pages; events that ended within 30 days (`ENDED_GRACE_SECONDS`) keep a `noindex` page with an "ended" notice; older or removed records (`is_active === false`, or absent from the catalogue) get no file → 404 after the next build. After hydration the page recomputes status from the event times, so an event that ends between builds shows as ended.
- **Platform pages** exist only for reviewed profiles in `platformProfiles.ts` (Codeforces, LeetCode, CodeChef, AtCoder, Yukicoder, NowCoder, Devfolio, Unstop, Devpost). With fewer than 3 current events the page stays reachable but `noindex` and is not linked from listings.
- **Filters and pagination** never change the URL (component state only), so they cannot create duplicate indexable URLs.
- **No location or mode pages** (SEO-015 deferred).

### 4.2 Data retrieval

- No by-id API endpoint is used or assumed. `scripts/prerender.mjs` fetches the full list catalogue of each type (`skip`/`limit=1000`, no filters — the same call the browser calendar makes) and passes it to `buildSiteData()` exported from `src/entry-server.tsx`.
- Each prerendered page embeds only the data it needs (`contests-feed` / `hackathons-feed` + `site-index` on listings, `route-data` on platform/event pages, `not-found: true` in `404.html`). Read with `getSeed()` (consumed once) or `getBuildData()` (static, not consumed) from `src/lib/prerender.ts`.
- For client-side navigation the same payloads are written to `dist/data/site-index.json`, `dist/data/platforms/{type}/{slug}.json` and `dist/data/events/{type}/{id}.json` and loaded by `src/lib/useBuildData.ts`.
- Pages are as fresh as the last build; a scheduled rebuild (Vercel Deploy Hook) is still an open owner decision.

### 4.3 Sitemap and metadata

- Static-route metadata: `src/lib/seoPages.ts`, rendered by `<SEO/>`. Dynamic pages render `<PageMeta/>` (exported by `components/SEO.tsx`) themselves.
- `dist/sitemap.xml` is built from the **rendered** pages: listed only when the page has a canonical and no `noindex`. The build fails on: ≠ 1 `<title>`, ≠ 1 `<h1>`, a wrong or missing canonical on an indexable page, a canonical on a noindex page, duplicate titles among indexable pages, non-lowercase or duplicate generated routes.

## 5. Component hierarchy

```text
Homepage (pages/homepage.tsx)            product story, see docs/design-system/DESIGN_SYSTEM.md §9
├─ HeaderComponent        components/homepage/header.tsx      (nav + antd Drawer)
├─ LandingComponent       components/homepage/landingComponent.tsx (Squares + DesktopRiveLayer ≥1024px)
├─ AppShowcase, HowItWorks, WebDiscovery, PlatformCoveredMarquee, ClosingCta
└─ Footer                 components/homepage/footer.tsx      (global footer, every page)

Contestpage (pages/contests.tsx)
├─ HeaderComponent
├─ ContestSection         components/Contests/contests.tsx
│   ├─ StatusDropdown, PlatformDropdown, <input> search
│   ├─ ContestCalendar → CalendarPill
│   ├─ ContestCard → ContestVisual → PlatformLogo
│   ├─ ContestDetailsModal
│   └─ SkeletonCard, CalendarSkeleton
└─ Footer

Hackathon page (pages/hackathons.tsx)
├─ HeaderComponent
├─ ContestSection (sic)   components/Hackathons/hackathons.tsx
│   ├─ StatusDropdown, PlatformDropdown, <input> search
│   ├─ ContestCalendar → CalendarPill
│   ├─ ContestCard → HackathonBanner, PlatformMiniLogo
│   ├─ ContestDetailsModal → PlatformLogo
│   └─ SkeletonCard, CalendarSkeleton
└─ Footer

BugBountyPage (pages/bugbounty.tsx)
├─ HeaderComponent
├─ BugBountySection       components/Bugbounties/bugbounty.tsx
└─ Footer
```

**Important:** subcomponents such as `ContestCard`, `ContestCalendar`, `StatusDropdown`, `PlatformDropdown`, `ContestDetailsModal`, and the skeletons are **file-local (not exported)**. The contests and hackathons files each define their **own copies** with the same names. Nothing is shared between features except `HeaderComponent` and `Footer`. See [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md) (TD-1).

---

## 6. Data flow

### 6.1 API endpoints

| Env var | Used by | Endpoint shape (from code) |
|---|---|---|
| `VITE_CONTESTS_API_URL` | `components/Contests/contests.tsx`, `components/homepage/contests.tsx` | `GET {base}?skip&limit&status_filter&platform_id&q` |
| `VITE_HACKATHONS_API_URL` | `components/Hackathons/hackathons.tsx`, `components/homepage/hackathons.tsx` | `GET {base}?skip&limit&status_filter&platform_id&mode&q` (`mode` is supported by the URL builder but never passed) |

- **Response envelope (as consumed):** `{ success, data: Record[], message?, pagination: { total, limit, offset, has_more } }`.
- **Record fields:** `id, name, url, start_time, end_time` (Unix seconds), `duration` (seconds), `description, platform_id, platform_name, category_id, category_name, banner, mode, location, prize_pool, amount, currency, difficulty, tags, is_active, status ("ongoing"|"upcoming"|"ended"), created_at, updated_at`.
- **Status mapping:** the UI uses `live` for API `ongoing`/`active`. The request filter `status_filter=active` means live, and `upcoming` means upcoming.
- **Authentication:** none.
- **Backend:** external, not in this repo.

### 6.2 Contests page (`components/Contests/contests.tsx`)

```text
mount
 ├─ Effect A (catalogue): fetchCompleteContestCatalog(apiUrl)
 │     loop fetchContestPage(skip, limit=MASTER_PAGE_SIZE=1000) until !has_more
 │     strict checks: pagination required, offset match, total unchanged, no dupes
 │     → masterContests, masterTotal  (drives calendar, status counts, platform list,
 │                                      platform_id lookup, verified match count)
 ├─ Effect B (feed): on [activeTab, activePlatform→platform_id, debouncedSearch]
 │     fetchContestPage(skip=0, limit=CARD_PAGE_SIZE=20, status_filter, platform_id, q)
 │     → contests (filtered again client-side by status), feedNextOffset, feedHasMore
 ├─ loadMoreContests(): next page, triggered by onScroll / IntersectionObserver
 │     sentinel / auto-fill effect / "Load more now" button; merges by id
 └─ search: input → 350 ms debounce (SEARCH_DEBOUNCE_MS) → debouncedSearch → Effect B

Transform: RawContest → normalizeApiContest() → Contest
   (type coercion, tags normalisation, status mapping, drops rows without id/name/url/times)
Display:   cleanContestDescription() (parses Slate-like JSON, strips markdown),
           formatDateTime/formatDuration/timeUntil/timeLeft (en-IN locale, viewer TZ),
           formatPrize (Intl currency), getGoogleCalendarUrl, shareContest (Web Share → clipboard)
Errors:    feed error → red error box; catalogue error → "Retry calendar" (cards still work);
           load-more error → retry button
Race safety: feedGenerationRef + AbortController per request
```

### 6.3 Hackathons page (`components/Hackathons/hackathons.tsx`)

The flow is the same pattern, with these differences:

- `fetchCompleteHackathonCatalog` caps the loop at 200 pages and has **lenient** pagination. It infers values when `pagination` is missing.
- `normalizeContest(raw, index)` falls back to the array index if `id` is missing.
- The banner comes from `banner` or `hackathon_banner`.
- Status is derived with `getContestStatus()` (API status, then time comparison).
- The feed sets `serverHasMore` only if the returned page is full (≥ 20 items).
- Desktop auto-fill only runs at `min-width: 80rem`.
- Selecting a platform without a `platform_id` shows an error.

### 6.4 Homepage previews (no longer rendered)

Since the 2026-11-28 homepage redesign these components are not used by any route; the files are kept. The prerender no longer fetches their preview seeds.

- `components/homepage/contests.tsx`: `fetchContestPreview(base, "upcoming" | "active")` with `limit=5` runs in parallel via `Promise.allSettled`. Results are validated (`isValidContest`), sorted, and capped at 5. Each column has its own error state.
- `components/homepage/hackathons.tsx`: uses `fetchHackathonPreview` + `normalizeHackathon` in the same way. Part of the source was flattened in the export *(partially unverified)*.

### 6.5 Caching and state

- **No HTTP or data cache.** Every navigation refetches. There's no React Query or SWR.
- **No persisted state.** Filters, search, and calendar month live in component state and reset on navigation, and nothing is written to the URL.
- **No global state.**

---

## 7. Styling and design system

- **Tailwind 3** (`tailwind.config.js`) scans `./index.html` and `./src/**/*.{js,jsx,ts,tsx}`. The only extension is `fontFamily.rubik = ['Rubik', 'sans-serif']` (used via the `font-rubik` class). How Rubik is loaded is *(unverified)*.
- **Global CSS:** `src/index.css` holds only the Tailwind directives. `src/App.css` exists but isn't imported by `App.tsx`.
- **Component CSS:** `src/components/homepage/button.css` defines `.animated-button`. Where it's imported is *(unverified)*. The list pages inject a `<style>` block for `.contest-hidden-scrollbar`.
- **Tokens (de facto, not centralised):**
  - Background: `#020202` / `#050505` / `#080808`.
  - Accent: Tailwind `purple-300…700`, `#8C45FF`, `#622bff` (button).
  - Gradient bottom: `#2C114A` (Squares).
  - Status colours: red for live, purple for upcoming, white/35 for ended.
  - Per-platform colours live in each file's `PLATFORM_META`.
- **Patterns:** glass cards (`border-white/10 bg-gradient-to-br from-white/[0.03] to-purple-950/20 rounded-2xl`), pill badges, `rounded-[28px]` panels, blurred purple glow blobs, hover lift (`hover:-translate-y-1`).
- **Breakpoints:** Tailwind defaults (sm 640, md 768, lg 1024, xl 1280, 2xl 1536) plus arbitrary `min-[2200px]`.
  - JS breakpoints: `matchMedia("(min-width: 80rem)")` (= xl) on list pages, and `innerWidth >= 1024` for Rive on the homepage.
- **Layout convention (list pages):** at xl and up, the calendar and cards are two independently scrolling panels coupled by `createStrictLinkedWheelHandler`. Below xl, the window scrolls.
- **Animation:**
  - Rive: cat on the homepage contests preview; hero eyes tracking the pointer.
  - DotLottie: hackathon preview, contact, bug-bounty empty state.
  - Canvas `Squares` grid with a continuous rAF loop.
  - Scroll reveals on the homepage (`useReveal`); the typewriter and CountUp stats are gone.
  - Tailwind `transition`/`animate-pulse`/`animate-spin`.

---

## 8. Build and deployment

| Item | Value |
|---|---|
| Dev | `npm run dev` → `vite` |
| Build | `npm run build` → `tsc -b && vite build && node scripts/prerender.mjs` (type errors fail the build; the prerender fetches the live API and fails on any SEO invariant, see §4.3) |
| Preview | `npm run preview` |
| Lint | `npm run lint` → `eslint .` |
| Output | `dist/` (gitignored) |
| Deploy | Vercel. `vercel.json` is empty (no rewrites); 404s are served from `dist/404.html`. Build and env settings are configured in the Vercel dashboard *(not in repo)* |

---

## 9. Key architectural decisions (summary)

See [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md) for the full list, trade-offs, and technical debt.

1. Vite SPA with build-time prerendering and hydration; no runtime SSR.
2. Components call the API directly; there's no service layer.
3. A dual fetch pipeline (paged card feed + full catalogue) produces exact counts and a complete calendar.
4. Features are self-contained single files, with duplication across features.
5. Client-side SEO metadata via `react-helmet-async`.
6. Heavy use of decorative animation libraries.
