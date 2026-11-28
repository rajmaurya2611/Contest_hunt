# ContestHunt — Feature → File Mapping

This is the fastest way to find where a feature lives.

- All paths are under `src/` unless noted.
- "(local)" means the function or component is defined inside that file and isn't exported.
- Styles are Tailwind classes inline in the listed TSX unless noted.

| Feature | Page | Components | API / data | Styles | Related config |
|---|---|---|---|---|---|
| Homepage | `pages/homepage.tsx` | `components/homepage/{header,landingComponent,Squares,contests,platforms,hackathons,stats,bugbounty,contactus,footer}.tsx` | Contests + Hackathons API previews (`fetchContestPreview`, `fetchHackathonPreview`, local) | inline Tailwind, `components/homepage/button.css` | `VITE_CONTESTS_API_URL`, `VITE_HACKATHONS_API_URL` |
| Hero / landing | `pages/homepage.tsx` | `components/homepage/landingComponent.tsx` (`LandingComponent`, local `DesktopRiveLayer`), `Squares.tsx` | — | inline | `public/redigen_1.riv` |
| Contest listing | `pages/contests.tsx` | `components/Contests/contests.tsx` → `ContestSection`, `ContestCard`, `ContestVisual`, `PlatformLogo` (local) | `fetchContestPage`, `normalizeApiContest`, `loadMoreContests` (local) | inline + injected `.contest-hidden-scrollbar` | `VITE_CONTESTS_API_URL`, `CARD_PAGE_SIZE=20` |
| Hackathon listing | `pages/hackathons.tsx` | `components/Hackathons/hackathons.tsx` → `ContestSection` (sic), `ContestCard`, `HackathonBanner`, `PlatformMiniLogo` (local) | `fetchHackathonPage`, `normalizeContest`, `getContestStatus` (local) | inline + injected style | `VITE_HACKATHONS_API_URL` |
| Bug bounty section | `pages/bugbounty.tsx`; homepage section | `components/Bugbounties/bugbounty.tsx`; `components/homepage/bugbounty.tsx` (duplicate) | none (static) | inline | `public/animations/coding.lottie` |
| Calendar (contests) | `pages/contests.tsx` | `ContestCalendar`, `CalendarPill`, `CalendarSkeleton` in `Contests/contests.tsx` | `fetchCompleteContestCatalog` (all pages, limit 1000) | inline | `MASTER_PAGE_SIZE=1000` |
| Calendar (hackathons) | `pages/hackathons.tsx` | same names in `Hackathons/hackathons.tsx` | `fetchCompleteHackathonCatalog` (≤200 pages) | inline | — |
| Linked calendar/card scrolling | list pages | `createStrictLinkedWheelHandler` (local, both list files) | — | xl layout classes | `matchMedia("(min-width: 80rem)")` |
| Search | list pages | `<input>` inside `ContestSection` (both files) | `q` query param, 350 ms debounce (`SEARCH_DEBOUNCE_MS`) | inline | — |
| Status filter | list pages | `StatusDropdown` (local, both files) | `status_filter` = `upcoming` \| `active` | inline | — |
| Platform filter | list pages | `PlatformDropdown`, `SmallPlatformLogo` (local) | `platform_id` resolved from the catalogue (`platformIdByName`) | inline | `PLATFORM_META` |
| Infinite scroll / load more | list pages | sentinel `paginationSentinelRef`, `handleCardsScroll`, "Load more" button | `skip` offset (`feedNextOffset`) | inline | `LOAD_MORE_THRESHOLD_PX=500` |
| Event details | list pages (modal) | `ContestDetailsModal` (local, both files) | data already loaded | inline | — |
| Add to Google Calendar | list pages + homepage previews | `getGoogleCalendarUrl`, `toGoogleCalendarDate` (local, 4 copies) | — | — | — |
| Share | list pages + homepage previews | `shareContest` / `shareHackathon` (local) | Web Share API → clipboard fallback | — | `APP_DOWNLOAD_URL` (Play Store) |
| Platform metadata (labels, colours, logos) | — | `PLATFORM_META` + `getPlatform` in `Contests/contests.tsx`, `Hackathons/hackathons.tsx`, `homepage/contests.tsx`, `homepage/hackathons.tsx` | — | Tailwind colour classes | `public/icons/*.png` |
| Platforms marquee | `pages/homepage.tsx` | `components/homepage/platforms.tsx` (`PlatformCoveredMarquee`) | static `platforms` array | inline | `public/icons/*` |
| Contact | `pages/homepage.tsx` | `components/homepage/contactus.tsx` (`ContactUs`) | `mailto:` (`CONTACT_EMAIL`) | inline | `public/animations/Gibli Tribute.lottie` |
| Navigation | all pages | `components/homepage/header.tsx` (`HeaderComponent`, local `navItems`) | — | inline + antd Drawer `styles` prop | routes in `App.tsx` |
| Footer | all pages | `components/homepage/footer.tsx` (`Footer`) | — | inline | — |
| Loading states | list pages / previews | `SkeletonCard`, `CalendarSkeleton` (local), `ListSkeleton` (homepage, local) | — | `animate-pulse` | — |
| Error states | list pages / previews | inline JSX in each section | API error messages via `getApiErrorMessage` (local) | red-500 classes | — |
| SEO metadata | all routes | `components/SEO.tsx` (`SEO`, `PageMeta`); static map `lib/seoPages.ts` | — | — | `src/App.tsx` (`HelmetProvider`), `index.html` |
| Platform pages | `pages/platformPage.tsx` | `shared/eventUi.tsx` (`Breadcrumbs`, `EventRow`) | build payload `route-data` / `/data/platforms/{type}/{slug}.json`; `lib/platformProfiles.ts` | inline + `homepage/ui.ts` | `buildSiteData` |
| Event pages | `pages/eventPage.tsx` | `shared/eventUi.tsx` (`StatusPill`, `ShareButton`) | build payload `route-data` / `/data/events/{type}/{id}.json`; `lib/events.ts` | inline + `homepage/ui.ts` | `buildSiteData` |
| Listing guides | `pages/contests.tsx`, `pages/hackathons.tsx` | `shared/ListingGuide.tsx` (`ListingLead`, `ListingGuide`) | `site-index` (platform links, card → event links via `useEventPagePath`) | inline | — |
| About / contact / privacy | `pages/about.tsx`, `pages/privacy.tsx` | — | static | `homepage/ui.ts` | `CONTACT_EMAIL` in `homepage/ui.ts` |
| Robots / sitemap | — | — | — | — | `public/robots.txt`, `scripts/prerender.mjs` (generates `dist/sitemap.xml` from rendered indexable pages, plus `dist/data/*.json`) |
| Analytics | all routes | `<Analytics/>` in `App.tsx` | Vercel | — | `@vercel/analytics` |
| SPA routing on host | — | — | — | — | `vercel.json` |
| Global styles / font | — | — | — | `index.css`, `tailwind.config.js` (`font-rubik`) | `postcss.config.js` |
