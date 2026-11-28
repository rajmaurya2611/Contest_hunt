# ContestHunt — Developer Quick Reference

## 1. Commands (verified in `package.json`)

| Purpose | Command | Runs |
|---|---|---|
| Install | `npm install` | — (`package-lock.json` present, lockfileVersion 3) |
| Dev server | `npm run dev` | `vite` |
| Production build | `npm run build` | `tsc -b && vite build && node scripts/prerender.mjs` → `dist/` (prerenders every public route incl. platform and event pages; fetches the live API incl. full catalogues; fails if unreachable or if a page breaks an SEO invariant) |
| Preview build | `npm run preview` | `vite preview` |
| Lint | `npm run lint` | `eslint .` |
| Tests | **none configured** | — |

**Environment:** Vite 7 requires Node `^20.19.0 || >=22.12.0`, according to the lockfile's engine metadata. There's no `.nvmrc` or `engines` field in `package.json`.

## 2. Important configuration files

| File | Controls |
|---|---|
| `vite.config.ts` | `plugins: [react()]`. No aliases, no proxy, default `base` |
| `tsconfig.app.json` | ES2022, `strict`, `noUnusedLocals`, `noUnusedParameters`, `jsx: react-jsx`, bundler resolution, `include: ["src"]` |
| `tsconfig.node.json` | Types for `vite.config.ts` |
| `eslint.config.js` | Flat config: js recommended, typescript-eslint recommended, react-hooks `recommended-latest`, react-refresh (vite). Ignores `dist` |
| `tailwind.config.js` | `content: ['./index.html','./src/**/*.{js,jsx,ts,tsx}']`, `fontFamily.rubik` |
| `postcss.config.js` | `tailwindcss`, `autoprefixer` |
| `vercel.json` | Empty `{}`: no rewrites; unmatched paths get `dist/404.html` (HTTP 404) |
| `index.html` | Shell + static `<title>` |
| `public/robots.txt`, `scripts/prerender.mjs` (generates `dist/sitemap.xml`) | Crawling |

## 3. Environment variables (names only)

| Name | Used in | Required |
|---|---|---|
| `VITE_CONTESTS_API_URL` | `components/Contests/contests.tsx`, `components/homepage/contests.tsx` | Yes. Missing → error message shown in the UI |
| `VITE_HACKATHONS_API_URL` | `components/Hackathons/hackathons.tsx`, `components/homepage/hackathons.tsx` | Yes |

`VITE_*` values are embedded into the public client bundle at build time. Don't put secrets in them.

## 4. Routing reference

| Path | Page file | Feature component |
|---|---|---|
| `/` | `src/pages/homepage.tsx` | `src/components/homepage/*` |
| `/contests` | `src/pages/contests.tsx` | `src/components/Contests/contests.tsx` |
| `/hackathons` | `src/pages/hackathons.tsx` | `src/components/Hackathons/hackathons.tsx` |
| `/bug-bounties` | `src/pages/bugbounty.tsx` (noindex) | `src/components/Bugbounties/bugbounty.tsx` |
| `/about`, `/privacy` | `src/pages/about.tsx`, `src/pages/privacy.tsx` | — |
| `/{contests\|hackathons}/:platformSlug` | `src/pages/platformPage.tsx` | `src/components/shared/eventUi.tsx` |
| `/{contests\|hackathons}/:platformSlug/:eventSlug` | `src/pages/eventPage.tsx` | `src/components/shared/eventUi.tsx` |

The catch-all is `*` → `src/pages/notfound.tsx` (prerendered to `dist/404.html`). Static-route metadata: `STATIC_PAGES` in `src/lib/seoPages.ts`; dynamic pages use `<PageMeta/>`. Which platform/event pages exist is decided by `buildSiteData()` in `src/lib/siteData.ts` at build time. Full URL rules: [PROJECT_ARCHITECTURE.md §4](./PROJECT_ARCHITECTURE.md#4-routing-and-public-url-architecture-arch-001-2026-11-28).

## 5. Constants worth knowing

| Constant | Value | File(s) |
|---|---|---|
| `CARD_PAGE_SIZE` | 20 | both list files |
| `MASTER_PAGE_SIZE` | 1000 | both list files |
| `SEARCH_DEBOUNCE_MS` | 350 | both list files |
| `LOAD_MORE_THRESHOLD_PX` | 500 | both list files |
| Preview limit | 5 | homepage/contests.tsx, homepage/hackathons.tsx |
| `APP_DOWNLOAD_URL` | Google Play listing for `com.miraidyo.contesthunt` | list files + previews |
| `CONTACT_EMAIL` | contact address constant | homepage/contactus.tsx |
| `SITE` | `https://contesthunt.in` | components/SEO.tsx |

## 6. API reference (as consumed by the frontend)

**Request:** `GET {VITE_*_API_URL}` with these query params:

| Param | Values | Notes |
|---|---|---|
| `skip` | int | offset |
| `limit` | int | 20 (feed), 5 (preview), 1000 (catalogue; treated as backend max per code comment) |
| `status_filter` | `upcoming` \| `active` | hackathon type also declares `past` (unused) |
| `platform_id` | int | resolved from catalogue records |
| `q` | string | free-text search |
| `mode` | string | hackathons only. Supported by `buildHackathonApiUrl`, never sent |

**Response:**

```text
{ success: boolean,
  data: Event[],
  message?: string,
  pagination: { total, limit, offset, has_more } }
```

**Event fields used:** `id, name, url, start_time, end_time, duration, description, platform_id, platform_name, category_id, category_name, banner, mode, location, prize_pool, amount, currency, difficulty, tags, is_active, status, created_at, updated_at`.

- Times are Unix **seconds**.
- `status` is one of `ongoing` | `upcoming` | `ended`.
- The UI maps `ongoing` → `live`.

**Errors:** non-2xx or `success:false` throws, using `message`, `detail`, or `error.message` from the payload when present.

**Auth:** none.

## 7. Important (file-local) components

There are **no exported shared UI primitives**. The only cross-page components are:

| Component | File |
|---|---|
| `HeaderComponent` | `src/components/homepage/header.tsx` |
| `Footer` | `src/components/homepage/footer.tsx` |
| `SEO` | `src/components/SEO.tsx` |
| `Squares` | `src/components/homepage/Squares.tsx` (exported, used only by the hero) |

Reusable-in-principle, but currently local and duplicated in both list files:
- `ContestCard`, `ContestCalendar`, `CalendarPill`, `ContestDetailsModal`
- `StatusDropdown`, `PlatformDropdown`, `SkeletonCard`, `CalendarSkeleton`
- `createStrictLinkedWheelHandler`
- Icons: `CalendarPlusIcon`, `ExternalLinkIcon`, `ShareIcon`, `ChevronDownIcon`

To reuse one, extract it into a shared module as an explicit refactor.
