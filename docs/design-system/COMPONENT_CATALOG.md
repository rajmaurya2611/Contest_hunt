# ContestHunt — Component Catalog

"Local" means the component is defined inside a file and isn't exported. Reusing it requires extraction first (see the [AI_DESIGN_GUIDE](./AI_DESIGN_GUIDE.md)). Class details marked [Unverified] were flattened in the export.

## Shared / global

| Component | File | Export | Visual responsibility | Variants | Responsive | Dependencies |
|---|---|---|---|---|---|---|
| `HeaderComponent` | `src/components/homepage/header.tsx` | default | Logo ("Contest" + "Hunt"), desktop nav (Home, Contests, Hackathons, Bug Bounties) with an active indicator, mobile hamburger → right-side antd `Drawer` (`width min(320px, 85vw)`, bg `#020202`, header border `#262626`, mask `rgba(0,0,0,0.7)`), drawer tagline "Discover. Compete. Win." | Active link when `pathname === item.to` *(indicator styling unverified)* | Hamburger replaces the nav below some breakpoint *(unverified which)* | react-router `Link`, antd `Drawer`, `@ant-design/icons` |
| `Footer` | `src/components/homepage/footer.tsx` | default | © year ContestHunt · "Made with love in India by Team Miraidyo" | — | [Unverified] | — |
| `Squares` | `src/components/homepage/Squares.tsx` | default | Animated canvas grid background with a gradient and vignette | Props: `direction`, `speed`, `borderColor`, `squareSize`, `hoverFillColor`, `backgroundTop`, `backgroundBottom`, `withVignette` | Fills its parent | — |

## Listing-page components (`components/Contests/contests.tsx` and `components/Hackathons/hackathons.tsx`, each defines its own copy)

| Component | Visual responsibility | Key styling | Variants | Responsive |
|---|---|---|---|---|
| **Search input** (inline `<input>`) | Free-text search | `h-[46px] rounded-2xl border-white/10 bg-white/[0.04] px-5 text-sm`, focus `border-purple-500/50 ring 4px rgba(140,69,255,.08)`. The **placeholder is the only label**. | Contests sets `maxLength={100}`, hackathons doesn't | `md:col-span-8`, full width on mobile |
| `StatusDropdown` | Upcoming/Live selector with counts | Trigger `h-[46px] rounded-2xl`. Menu `bg-[#080808] rounded-2xl p-1` with `z-40`. Item active `bg-purple-500/10 text-white`. Count chip `rounded-full bg-white/10 text-xs text-white/40`. | Count shows `—` (contests) or `…` (hackathons) while loading | `md:col-span-2` |
| `PlatformDropdown` | Platform filter with logos | Same as above, `max-h-[280px] overflow-y-auto` | "All Platforms" (purple dot) | `md:col-span-2` |
| `SmallPlatformLogo` | 20px logo with a dot fallback | `h-5 w-5 object-contain` | Error → dot | — |
| `PlatformLogo` | 48px logo tile | `h-12 w-12 rounded-2xl border-white/10 bg-white/[0.04] p-2.5`, `group-hover:scale-110` | Error → coloured dot | — |
| `ContestVisual` *(contests only)* | Banner thumbnail, or the logo when there is no banner | 48px `rounded-2xl object-cover` | Banner / logo | — |
| `ContestCard` *(contests)* | Contest card | `rounded-2xl p-5 min-h-[340px]` gradient surface, status hairline, header (logo + platform label + timing + status badge), 2-line title `h-12`, inset Starts/Duration box, 2-line description, extras line (category, mode, location, prize, difficulty, 2 tags, max 3), footer actions | Status live/upcoming/ended | Fills the grid cell |
| `ContestCard` *(hackathons)* | Hackathon card | `rounded-2xl p-3 sm:p-4 min-h-[285px]`, `HackathonBanner` on top, mini logo + platform + status, title + countdown pill, description, **Mode chip** (globe/pin icon) + **Location chip**, Prize/Level/tag chips, Starts · Duration row, footer actions | Status; banner cover vs contain (aspect ratio 1.45–3.35) | Chips wrap on mobile |
| `HackathonBanner` | Banner with fallback to the logo | `h-[116px] sm:h-[140px] md:h-[150px] rounded-2xl`, bottom scrim | cover / `contain p-3` | — |
| `PlatformMiniLogo` | 36–44px logo | `h-9 w-9 sm:h-11 sm:w-11 rounded-xl` | Error → dot | — |
| Card actions | "Add Calendar" primary + icon links | Primary: `rounded-2xl border-purple-500/30 bg-purple-500/10 px-3 py-2.5 text-[0.72rem] font-semibold text-purple-300 hover:bg-purple-500/15` + `CalendarPlusIcon`. Icons: `ExternalLinkIcon` (25px) `<a aria-label="Visit contest">`, `ShareIcon` (23px) `<button aria-label="Share contest">`, `text-white/45 hover:scale-110 hover:text-purple-300` | — | — |
| `ContestCalendar` | Month grid | Panel `rounded-[28px] p-4 md:p-5`, eyebrow "Contest/Hackathon Calendar", month title, counts line, Expand/Collapse, Prev/This/Next month buttons, 7-col weekday header, 42-cell grid `border-white/10`, today `bg-purple-500 rounded-full`, focused day `bg-purple-500/[0.08] ring-1 ring-purple-500/30`, count chip, "+N more" | Collapsed (2 pills/day, single-letter weekdays) vs expanded (3 pills, full weekdays, taller cells) | Hackathon version shortens labels on mobile ("Prev"/"Next"), hides counts and logos |
| `CalendarPill` | Event pill in a cell | `rounded-lg border px-2 py-1 font-semibold` + status pill colours, time (expanded), logo, truncated name | compact / expanded | Hackathon: logo and time hidden below `sm` |
| `ContestDetailsModal` | Event detail dialog | Overlay `fixed inset-0 z-50 bg-black/70 backdrop-blur-sm`. Panel `max-w-xl rounded-[28px] bg-[#050505] p-5`. Hairline. "Close" pill. Logo + platform + badge. `text-2xl` title. Description. Meta grid (Starts, Ends, Duration, Timeline, plus Category/Mode/Location/Difficulty/Prize/Tags for contests). Updated date. Action row. | Contest modal shows more metadata. Hackathon modal clamps the description to 4 lines. | `max-h-[90vh]` / `100dvh-1.5rem`, scrolls |
| `SkeletonCard` / `CalendarSkeleton` | Loading placeholders | Same surfaces; `animate-pulse bg-white/10` bars; calendar `min-h-[520px]` | Contest vs hackathon shapes | — |
| Empty state | "No contests/hackathons found" + hint | `rounded-3xl border-white/10` gradient, `px-6 py-20 text-center`, `text-lg` heading, `text-sm text-white/40` hint | — | — |
| Error state | Error message panel | `rounded-3xl border-red-500/20 bg-red-500/10 px-6 py-10 text-sm text-red-400` | Calendar error: `rounded-2xl` box + "Retry calendar" button | — |
| Load-more footer | Status + button | Spinner, `text-xs text-white/35–40`. Button `rounded-xl border-purple-500/30 bg-purple-500/10 px-5 py-2.5 text-xs` (contests) or a neutral variant (hackathons) | Loading / error / done | — |
| Icons | `CalendarPlusIcon`, `ExternalLinkIcon`, `ShareIcon`, `ChevronDownIcon` | Inline SVG, `currentColor`, `aria-hidden` | — | — |

## Homepage components (`components/homepage/*`) — product-story layout (2026-11-28)

Section order and rationale are in [DESIGN_SYSTEM.md §9](./DESIGN_SYSTEM.md#9-homepage-product-story-2026-11-28).

| Component | On homepage? | Responsibility | Details |
|---|---|---|---|
| `LandingComponent` | Yes (1) | Hero | `Squares` background and `DesktopRiveLayer` (`/redigen_1.riv`, ≥1024px, eye tracking) **unchanged**. The only H1, short static intro, primary CTA "Explore coding contests" → `/contests`, secondary "Get the Android app" (Play Store), quiet "Or browse hackathons" link and "iOS coming soon" text. |
| `AppShowcase` (`appShowcase.tsx`) | Yes (2) | Android app showcase | Three real screenshots in `PhoneFrame`: Hackathons, Explore (centre), LeetCode platform view. Snap strip below `md`, composed trio from `md`. "Get it on Google Play" + "iOS coming soon" label. |
| `HowItWorks` (`howItWorks.tsx`) | Yes (3) | Discover / Keep track / Take part | Numbered `<ol>`; each step pairs a 4:5 crop of a real screen with two lines of copy. |
| `WebDiscovery` (`webDiscovery.tsx`) | Yes (4) | Doorways to listing pages | Two large router links (`/contests`, `/hackathons`) and a modest inline `/bug-bounties` link. No event feeds. |
| `PlatformCoveredMarquee` (`platforms.tsx`) | Yes (5) | Platform ecosystem | Static logo grid from the existing `platforms` list (no marquee, no outbound links) and a non-affiliation note. Export name kept. |
| `ClosingCta` (`closingCta.tsx`) | Yes (6) | Conclusion | Google Play primary, `/contests` secondary, `/hackathons` link, one-line contact email. |
| `PhoneFrame` (`phoneFrame.tsx`) | Shared | Device frame | Fixed 720×1606 intrinsic size, `aspect-[720/1606]`, never stretched. |
| `icons.tsx` | Shared | `PlayIcon`, `ArrowRightIcon` | Small SVG icons; no emoji. |
| `useReveal.ts` | Shared | Scroll reveals | Opt-in via `data-reveal`; disabled for reduced motion. |
| `ui.ts` | Shared | Class recipes | Adds `PLAY_STORE_URL`, `EYEBROW_CLASS`, `DISPLAY_H2_CLASS`. |
| `ContestSection`, `ContestListItem` (homepage `contests.tsx`) | **No** (file kept) | Former contest feed preview | Removed from the homepage to avoid duplicating `/contests`. |
| `HackathonSection` (homepage `hackathons.tsx`) | **No** (file kept) | Former hackathon feed preview | Removed from the homepage to avoid duplicating `/hackathons`. |
| `AboutSection` (`about.tsx`) | **No** (file kept) | Former "What is ContestHunt?" | Its message now lives in the hero, app showcase and How it works. |
| `ContestStats` (`stats.tsx`) | **Deleted** 2026-11-28 | "Our Impact" | Numbers could not be verified (CONTENT-001). |
| `BugBountySection` (homepage `bugbounty.tsx`) | **No** (file kept) | Bug bounty empty state | Replaced by a modest link in `WebDiscovery`. |
| `ContactUs` (`contactus.tsx`) | **No** (file kept) | Contact form | Replaced by a one-line email in `ClosingCta`. |
| `.animated-button` | — | Legacy CSS pill CTA | `button.css`. Usage [Unverified]. |

## Shared components (since 2026-11-28)

| Component | File | Used by |
|---|---|---|
| `Footer` (redesigned) | `components/homepage/footer.tsx` | every page incl. 404 — see DESIGN_SYSTEM.md §10.4 |
| `PageMeta` | `components/SEO.tsx` | platform and event pages (static routes go through `<SEO/>`) |
| `Breadcrumbs`, `StatusPill`, `EventRow`, `ShareButton` | `components/shared/eventUi.tsx` | platform and event pages |
| `ListingLead`, `ListingGuide` | `components/shared/ListingGuide.tsx` | `/contests`, `/hackathons` |
| Pages | `pages/about.tsx`, `pages/privacy.tsx`, `pages/platformPage.tsx`, `pages/eventPage.tsx` | — |

## Recommended for reuse on future pages

| Need | Reuse | Status |
|---|---|---|
| Page chrome | `HeaderComponent`, `Footer` | Exported ✅ |
| Event card | Contests `ContestCard` (contest pages). Hackathons `ContestCard` (hackathon pages). | **Extract first** |
| Detail layout | `ContestDetailsModal` structure (meta grid, action row) | Extract to a page-level `EventDetail` |
| Status badge / platform logo | `STATUS_STYLES`, `PlatformLogo`, `PLATFORM_META` | Extract to a shared module |
| Section background | Glow-blob layer + `#020202` section | Copy pattern, or extract `SectionShell` [Proposed] |
| Empty / error / skeleton | As listed above | Extract |
