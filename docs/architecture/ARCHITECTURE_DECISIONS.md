# ContestHunt — Architecture Decisions, Limitations & Technical Debt

No ADRs or design documents exist in the repository. The decisions below are **inferred** from the code unless they're marked *documented-in-code*, meaning a source comment states the intent.

## 1. Decisions

| ID | Decision | Evidence | Trade-offs |
|---|---|---|---|
| AD-1 | **Vite + React SPA, build-time prerendered for the 4 public routes** (SEO-001). The browser hydrates the prerendered HTML and then refreshes data live | `vite.config.ts`, `main.tsx`, `entry-server.tsx`, `scripts/prerender.mjs` | Crawlers see real content and metadata in initial HTML. Snapshot is as fresh as the last build (manual redeploy). The build needs the API to be reachable |
| AD-2 | **Declarative React Router** (`BrowserRouter` + `<Routes>`) with a flat set of 4 routes plus a `*` not-found route | `App.tsx`, `pages/notfound.tsx` | Simple. No loaders, no lazy routes |
| AD-3 | **Vercel hosting; static files only, no rewrites.** Unmatched paths get the prerendered `dist/404.html` with HTTP 404 (SEO-006) | `vercel.json`, `@vercel/analytics` | Prerendered routes are served as static files. `dist/_shell.html` (empty SPA shell) is still generated as an artifact but is not used as a fallback. HTTP 404 and trailing-slash handling on Vercel are unverified until deployment |
| AD-4 | **No API or service layer; components fetch directly** (inferred) | fetch functions inside each feature file | Each file is self-contained. Logic is duplicated and harder to test or reuse |
| AD-5 | **Server-side filtering for the card feed, 20 per page** | *documented-in-code*: "instead of loading 100 mixed contests and filtering them locally" | Lightweight feed requests |
| AD-6 | **A separate complete-catalogue fetch** for the calendar, status counts, and platform list | *documented-in-code*: "The endpoint has no month/date-range filter… we must retrieve all pages" | Exact counts and a full calendar, at the cost of downloading the whole dataset on every visit |
| AD-7 | **Prefer accuracy over fabricated counts:** the contests catalogue throws on inconsistent pagination; the UI shows "—" or "N+" rather than wrong totals | *documented-in-code* (contests.tsx comments) | Correct numbers. The calendar may become unavailable if the API is inconsistent. The hackathons file is more lenient, which is inconsistent behaviour |
| AD-8 | **Linked dual-panel scrolling** at xl (the wheel moves the hovered panel, then hands off to the other, then to the page) | *documented-in-code* in hackathons.tsx | Distinctive UX. Complex, and coupled to layout classes |
| AD-9 | **Each feature lives in one large file** (inferred) | ~1,500-line list files | Easy to find code. Hard to share components or review changes |
| AD-10 | **Client-side SEO metadata** via `react-helmet-async` and a static path map | `SEO.tsx` | Simple. Invisible to non-JS crawlers, with no dynamic-route support |
| AD-11 | **Rich decorative animation** (Rive, Lottie, canvas, typewriter) for brand identity (inferred) | homepage components | Visual appeal, at the cost of bundle size, main-thread load, and INP risk |
| AD-12 | **Tailwind inline styling, no design-token layer** | `tailwind.config.js` minimal | Fast iteration. Colours and patterns are repeated as literals |
| AD-14 | **Data-driven pages are generated at build time from the list catalogue, keyed by API `id`** (ARCH-001, 2026-11-28) | `src/lib/siteData.ts`, `scripts/prerender.mjs` | No dependency on an unverified by-id endpoint; every URL is a real file, so invalid URLs are genuine 404s. Pages are only as fresh as the last build; renamed events change URL (client-side forward from the 404 page) |
| AD-15 | **Indexation is decided by content quality, not by route existence** (SEO-012/013/014) | `isEventIndexable`, `PLATFORM_MIN_CURRENT_EVENTS`, `STATIC_PAGES[...].noindex` | Thin pages stay usable and shareable but are `noindex` and out of the sitemap. Sitemap is derived from rendered heads, so it cannot disagree with page metadata |
| AD-16 | **One shared, framework-free event module** (`src/lib/events.ts`) for slugs, status, description cleaning and formatting used by the new pages and the prerender | `src/lib/events.ts` | The two large listing files still keep their own copies (TD-1); new code must use the shared module |
| AD-13 | **Times shown in the viewer's locale and timezone with the `en-IN` format** | format helpers | Natural for users. Can't be server-rendered deterministically |

## 2. Known limitations

- **Prerendering is build-time only:** no runtime SSR. Listing data in the HTML is a build-time snapshot. Unknown URLs still get the empty shell. See [../seo/CONTESTHUNT_MASTER_CHECKLIST.md](../seo/CONTESTHUNT_MASTER_CHECKLIST.md) (SEO-001).
- **Event detail URLs exist only for events in the catalogue at build time** (AD-14). The listing modal still doesn't change the URL; card titles link to the event page when one exists.
- **404 relies on host behaviour:** the not-found page is prerendered to `dist/404.html`; the real HTTP 404 status comes from Vercel and has not been verified on a live deployment.
- **Filters aren't in the URL:** filters, search, and calendar month can't be bookmarked or shared.
- **No data cache:** every navigation refetches, including the full catalogue.
- **No automated tests and no CI config** in the repo.
- **Bug bounties has no data source:** both bug-bounty components are static empty states. `/bug-bounties` is `noindex` and not in the sitemap or header (SEO-012).
- **Homepage stats removed:** `stats.tsx` (unverified 25+/300+/1000+/10K+) was deleted on 2026-11-28 (CONTENT-001).
- **The hackathon `mode` filter** is supported by the API URL builder but has no UI.

## 3. Technical debt

| ID | Item | Location | Suggested direction |
|---|---|---|---|
| TD-1 | Duplicated subcomponents and helpers across 4 files (`PLATFORM_META`, formatters, calendar, cards, dropdowns, modal, icons, share, Google Calendar URL) | `Contests/contests.tsx`, `Hackathons/hackathons.tsx`, `homepage/contests.tsx`, `homepage/hackathons.tsx` | Extract `src/lib/` (formatters, API client, platform metadata) and `src/components/shared/` in a dedicated refactor |
| TD-2 | Misleading names: default exports `ContestSection` (×3), `Contestpage` for hackathons, aliased page imports in `App.tsx` | listed files | Rename in a dedicated change |
| TD-3 | Duplicate bug-bounty component | `Bugbounties/bugbounty.tsx`, `homepage/bugbounty.tsx` | Keep one |
| TD-4 | Two Rive runtimes (`react-canvas` and `react-webgl2`) | landingComponent.tsx, homepage/contests.tsx | Standardise on one |
| TD-5 | antd pulled in only for `Drawer`; `@ant-design/icons` imported but not declared in `package.json` | header.tsx | Replace with a lightweight drawer, or declare the dependency |
| TD-6 | `@splinetool/react-spline` declared but unused | package.json | Remove after confirming |
| TD-7 | Unused assets: `App.css`, `assets/react.svg`, `public/vite.svg`, several `.riv`/`.lottie` files, `icons/google.png`, `icons/requestplatform.png` | see FILE_STRUCTURE §4 | Delete after a grep check |
| TD-8 | Missing `public/icons/default.png` (fallback path) | `getPlatform` in 4 files | Add the asset |
| TD-9 | Large commented-out legacy code | `landingComponent.tsx` | Remove |
| TD-10 | `"use client"` directives (Next.js leftovers) | most components | Remove consistently |
| TD-11 | `tailwind.config.js` uses CommonJS `module.exports` while `package.json` has `"type": "module"` (inferred risk; Tailwind's config loader may tolerate it) | tailwind.config.js | Convert to `export default` or rename to `.cjs` |
| TD-12 | Inconsistent pagination strictness between the contests and hackathons loaders | AD-7 | Unify the policy |
| TD-13 | Both list sections use `id="contests"` | list files | Use unique IDs |
| TD-14 | No route-level code splitting | App.tsx | `React.lazy` per page |
| TD-15 | README is the unmodified Vite template, with garbled duplicate headings | README.md | Replace with a project README linking these docs |
| TD-16 | `.env` present in the shared export despite being gitignored | root | Verify it isn't tracked in git |

## 4. Change log for this document

| Date | Change |
|---|---|
| 2026-11 | Initial version generated from repository inspection |
| 2026-11-28 | AD-14–AD-16 (route architecture, indexation gates, shared event module); limitations updated |
