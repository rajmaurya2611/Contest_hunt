# ContestHunt — Guide for AI Coding Agents

Read this guide first, then read [PROJECT_ARCHITECTURE.md](./PROJECT_ARCHITECTURE.md). Use [FEATURE_FILE_MAPPING.md](./FEATURE_FILE_MAPPING.md) to locate code.

## 1. Mental model in 30 seconds

- A Vite + React 19 + TypeScript SPA. `src/App.tsx` has 6 static routes plus platform and event routes generated from API data at build time (see PROJECT_ARCHITECTURE.md §4). Everything public is prerendered (no runtime SSR); there are no tests, no global state, and no service layer.
- `src/pages/*.tsx` are thin wrappers: `HeaderComponent` + one feature section + `Footer`.
- **Each big feature is a single large file** with everything inside it: fetching, normalisation, cards, calendar, dropdowns, modal, and pagination. Those files are `components/Contests/contests.tsx` and `components/Hackathons/hackathons.tsx`.
- Data comes directly from two external REST APIs via `fetch`, configured by `VITE_CONTESTS_API_URL` and `VITE_HACKATHONS_API_URL`.
- Styling is Tailwind classes inline. The look is dark (`#020202`) with a purple accent.

## 2. Naming traps (read before editing)

| Trap | Reality |
|---|---|
| `App.tsx` imports `ContestSection`, `HackathonSection`, `BugBountySection` from `./pages/*` | Those are **page** components, aliased on import. The feature components with the same names live in `components/` |
| Several default exports are named `ContestSection` | They're three different components: `components/Contests/contests.tsx`, `components/Hackathons/hackathons.tsx`, and `components/homepage/contests.tsx` |
| `pages/hackathons.tsx` exports `Contestpage` | It's the hackathons page |
| `ContestCard`, `ContestCalendar`, `StatusDropdown`, … | They're **local and duplicated** in both list files. Changing one doesn't change the other |
| `PLATFORM_META` | Exists in **4 files**. Adding a platform means updating each relevant copy |
| `Bugbounties/bugbounty.tsx` vs `homepage/bugbounty.tsx` | Two separate near-duplicate components |
| Both list sections use `id="contests"` | Hackathons too. Don't rely on the ID for anchors |
| `"use client"` | A Next.js leftover. Meaningless in Vite; leave it or remove it consistently |

## 3. Before making changes

1. Locate the feature in `FEATURE_FILE_MAPPING.md`, then open the actual file. Large files: search by function name rather than reading top to bottom.
2. If the change affects contests **and** hackathons, plan to edit both list files (and possibly both homepage previews).
3. Check whether a helper already exists in the file. These are re-implemented per file: `formatDuration`, `formatDateTime`, `timeUntil`, `timeLeft`, `formatPrize`, `getGoogleCalendarUrl`, `cleanDescription`/`cleanContestDescription`, `mergeUniqueContests`, `toFiniteNumber`, `toOptionalString`.
4. Understand the API contract (see [DEVELOPER_REFERENCE.md §6](./DEVELOPER_REFERENCE.md#6-api-reference)). The contests catalogue loader **throws** on missing or invalid pagination by design.
5. Check whether `HeaderComponent` or `Footer` is affected. They render on every page.

## 4. Recipe: adding a new route

1. Create a section component in a feature folder, for example `src/components/<Feature>/<feature>.tsx`. Use the PascalCase folder convention from `Contests/`.
2. Create `src/pages/<name>.tsx` that renders `<HeaderComponent/>`, your section, and `<Footer/>`, following `pages/contests.tsx`.
3. Register `<Route path="/<url>" element={<Page/>}/>` in `src/App.tsx`. Use lowercase, hyphenated paths with no trailing slash.
4. Add an entry to `STATIC_PAGES` in `src/lib/seoPages.ts` (set `noindex: true` for thin pages). Otherwise the route gets **no** title, description, or canonical.
5. Add a nav item to `navItems` in `components/homepage/header.tsx` (one list covers both desktop and the mobile drawer) if it belongs in the navigation.
6. Add the route to `STATIC_ROUTES` and to `planSite()` in `scripts/prerender.mjs` so it is prerendered. The sitemap is derived from the rendered pages (indexable ones only); don't maintain it by hand.
7. Data-driven routes: add them in `buildSiteData()` (`src/lib/siteData.ts`) so the build decides which pages exist, and render `<PageMeta/>` from `components/SEO.tsx` in the page. Never create pages from a hard-coded list of names, and never publish a page without an indexation decision.
8. Unknown URLs render `src/pages/notfound.tsx` via the `*` route. It is prerendered to `dist/404.html`, which the host serves with HTTP 404; keep it URL-independent and `noindex`. Don't add a catch-all rewrite to `vercel.json`.

## 5. While making changes

- **Preserve behaviour** in the list files. These areas are subtle and easy to break:
  - **Race protection:** `feedGenerationRef`, `loadingMoreRef`, and the `AbortController`s.
  - **Pagination:** offset is advanced by the **raw** row count (`rawCount`/`receivedCount`), not the count after filtering.
  - **Count logic:** `verifiedMatchingCount` / `knownMatchingCount` override unreliable server totals.
  - **Wheel handling:** `createStrictLinkedWheelHandler` is commented as "preserve exactly".
- Keep page-specific logic in its feature file. Extract a shared module (for example `src/components/shared/` or `src/utils/`) **only** as a deliberate, scoped refactor that updates every copy, never as a side effect of another task.
- **Follow existing patterns:** Tailwind inline classes, glass-card styles, status colours (red live / purple upcoming), `rounded-2xl`/`rounded-[28px]`, mobile-first responsive design with `sm`/`md`/`xl`/`2xl`.
- **Don't add dependencies without justification.** The bundle is already heavy (antd, two Rive runtimes, Lottie).
- **TypeScript is strict:** `noUnusedLocals` and `noUnusedParameters` will fail `npm run build`.
- **Keep SEO consistent:** every indexable route needs an entry in `SEO.tsx` and in `ROUTES` in `scripts/prerender.mjs` (which generates the sitemap).
- **Never** read out, print, or commit values from `.env`. Reference env vars by name only.
- Don't edit `vercel.json`, `vite.config.ts`, `tsconfig*.json`, `tailwind.config.js`, `eslint.config.js`, `robots.txt`, or `scripts/prerender.mjs` unless the task requires it.

## 6. After making changes

There's no test suite, so verification is manual plus build and lint:

1. `npm run lint`
2. `npm run build` (runs `tsc -b`; type errors fail the build)
3. `npm run dev` and check every affected route:
   - Contests and hackathons: search, status and platform filters, infinite scroll and the Load more button, the calendar (expand, month navigation, "+N more"), the modal, Add Calendar, and Share.
   - Mobile width (< 640 px) and xl (≥ 1280 px), because the scroll model differs.
   - Error path: temporarily point the env var to an invalid URL **locally only**.
4. If you add tests, introducing a framework (for example Vitest) is a dependency decision. Get approval and document it in `DEVELOPER_REFERENCE.md`.
5. Update these architecture docs if you add a route, directory, shared module, env var, or dependency.

## 7. Sensitive files

| File | Why |
|---|---|
| `.env` | Contains deployment API URLs. Gitignored. Never expose values. *Note: it was present in the repository export; confirm it isn't committed* |
| `src/App.tsx` | Route table + providers for the whole app |
| `src/components/SEO.tsx`, `public/robots.txt`, `scripts/prerender.mjs` (sitemap), `index.html` | Search visibility |
| `vercel.json` | Every request's routing on production |
| `components/homepage/header.tsx`, `footer.tsx` | Rendered on every page |
| `package.json` / lockfile | Dependency changes affect build and bundle size |

## 8. Known limitations to keep in mind

All public routes are prerendered from a build-time snapshot; unknown URLs get `dist/404.html` (HTTP 404 on Vercel, unverified until deployment). Other limitations:

- Unknown paths render the not-found page (`*` route, prerendered to `dist/404.html`). The HTTP 404 status depends on Vercel serving `404.html`; not yet verified on a live deployment (SEO-006).
- Filters aren't reflected in the URL.
- No caching; every visit runs the full-catalogue fetch.
- `icons/default.png` is missing.
- Extensive duplicated code across features.

Details are in [ARCHITECTURE_DECISIONS.md](./ARCHITECTURE_DECISIONS.md).
