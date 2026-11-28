# ContestHunt — Design System Reference

> This document reverse-engineers the **existing** visual language from source. It doesn't redesign anything.
> Source: repository export `Contest_hunt-main` (Nov 2026).
> Related: [COMPONENT_CATALOG.md](./COMPONENT_CATALOG.md) · [PAGE_TEMPLATES.md](./PAGE_TEMPLATES.md) · [RESPONSIVE_DESIGN.md](./RESPONSIVE_DESIGN.md) · [UI_UX_AUDIT.md](./UI_UX_AUDIT.md) · [AI_DESIGN_GUIDE.md](./AI_DESIGN_GUIDE.md) · Architecture: [../architecture/PROJECT_ARCHITECTURE.md](../architecture/PROJECT_ARCHITECTURE.md)

**Evidence levels**

| Tag | Meaning |
|---|---|
| **[Verified]** | Class strings were read from source (mainly `components/Contests/contests.tsx`, `components/Hackathons/hackathons.tsx`, `Squares.tsx`, `button.css`, `tailwind.config.js`). |
| **[Unverified]** | The JSX markup was flattened in the export (header, footer, landing hero, homepage previews, platforms, stats, contact, bug bounty). Text content and logic are known, but exact classes are not. |
| **[Proposed]** | A recommendation. It isn't in the code today. |

**No screenshots were provided** with this request. Everything here comes from code only.

---

## 1. Brand identity

| Aspect | Observed |
|---|---|
| Name | **ContestHunt**. The header renders it as two words, "Contest" + "Hunt", probably in two colours *(styling unverified)*. The share copy uses "Contest Calendar" / "Hackathon Calendar". |
| Tagline(s) | Header/drawer: "Discover. Compete. Win." Hero: "Never miss a Coding Contest again". Hero sub-line: "Real-time schedules for [typewriter platforms] from all major platforms". |
| Personality | A dark, "developer night-mode", neon-purple, playful aesthetic: animated cat (Rive), Ghibli-style Lottie, eye-tracking hero character, moving grid. |
| Logo assets | `public/contesthunt.png` (square). `public/white contest-hunt.png`. |
| Owner credit | Footer: "Made with love in India by Team Miraidyo" *(text verified)*. |
| Locale | Dates are formatted `en-IN`, 12-hour (e.g. `21 Nov 2026, 07:30 pm`). Currency uses `Intl.NumberFormat("en-IN")`. |

---

## 2. Colour system

There are **no CSS variables and no Tailwind colour extensions**. Every colour is a Tailwind default class or an arbitrary hex value written inline. The table below is the de-facto palette. [Verified unless noted]

### 2.1 Backgrounds and surfaces

| Role | Value | Where |
|---|---|---|
| Page background | `#020202` (`bg-[#020202]`) | List-page sections, antd Drawer (`backgroundColor: "#020202"`), `Squares` gradient top |
| Modal surface | `#050505` (`bg-[#050505]`) | `ContestDetailsModal` |
| Calendar in-month cell | `#050505` @ 60% (`bg-[#050505]/60`) | Calendar day cells |
| Calendar out-of-month cell | `bg-black/30` | Calendar |
| Dropdown menu surface | `#080808` (`bg-[#080808]`) | Status/Platform dropdown menus |
| Card surface | `bg-gradient-to-br from-white/[0.03] to-purple-950/20` | Contest card, hackathon card, empty state, skeletons |
| Calendar panel surface | `bg-gradient-to-br from-white/[0.035] to-purple-950/20` | Calendar, calendar skeleton |
| Input / control surface | `bg-white/[0.04]` → hover/focus `bg-white/[0.06]` | Search, dropdown triggers, secondary buttons |
| Inset info box | `bg-white/[0.025]` (card meta row), `bg-white/[0.03]` (modal grid) | Contest card, modal |
| Hero background | Canvas linear gradient `#020202` → `#2C114A`, plus a radial vignette `rgba(0,0,0,0.5)` → `rgba(6,0,16,1)` | `Squares.tsx` defaults |
| Drawer header divider | `#262626` | `header.tsx` (inline style) |
| Overlay | `bg-black/70 backdrop-blur-sm` (modal). Drawer mask `rgba(0,0,0,0.7)`. | Modal, Drawer |

### 2.2 Brand accent (purple)

| Role | Value |
|---|---|
| Primary accent text | `text-purple-300` (buttons), `text-purple-400` (eyebrow labels, links), `text-purple-500` (headline highlight, e.g. "**Contests**" in "Upcoming Contests") |
| Accent fill (tint) | `bg-purple-500/10` → hover `bg-purple-500/15`. Selected item `bg-purple-500/10`. Focused calendar day `bg-purple-500/[0.08]`. |
| Accent border | `border-purple-500/30` (buttons, badges). Hover on neutral elements `hover:border-purple-500/30`–`/40`. Focus `focus:border-purple-500/50`. |
| Solid accent | `bg-purple-500` (today's date circle, upcoming dot) |
| Brand hex | `#8C45FF` (glow blob `bg-[#8C45FF]/10`; shadow rgba `140,69,255`) |
| CTA hex (legacy button) | `#622bff` (`button.css` `.animated-button`) |
| Deep purple | `purple-950/20` (card gradient end), `purple-700/20` (top glow blob), `#2C114A` (hero gradient bottom) |
| Hackathon chips | Mode chip `border-purple-500/25 bg-purple-500/[0.09] text-purple-200`. Tags `border-purple-500/15 bg-purple-500/[0.04] text-purple-200/65`. |

### 2.3 Text

| Role | Value |
|---|---|
| Primary | `text-white` (titles, headings) |
| Strong secondary | `text-white/80` (calendar pill name), `text-white/75` / `/70` (meta values) |
| Secondary | `text-white/60`, `/55` (location chip, body notes) |
| Muted / body | `text-white/45` (descriptions, icon buttons), `text-white/40` |
| Labels / captions | `text-white/35` (uppercase labels, counts) |
| Faint | `text-white/30` (placeholder `placeholder:text-white/30`), `/25` (footnotes), `/20` (out-of-month dates, separators) |

### 2.4 Status colours

| Status | Badge | Dot | Calendar pill | Text |
|---|---|---|---|---|
| **Live** | `border-red-500/30 bg-red-500/10 text-red-400` | `bg-red-500` + `shadow-[0_0_10px_rgba(239,68,68,0.8)]` (red glow) | `… text-red-300 hover:bg-red-500/15` | `text-red-400` |
| **Upcoming** | `border-purple-500/30 bg-purple-500/10 text-purple-400` | `bg-purple-500` | `… text-purple-300 hover:bg-purple-500/15` | `text-purple-400` |
| **Ended** | `border-white/10 bg-white/[0.04] text-white/35` | `bg-white/25` | `… text-white/40` | `text-white/35` |
| Error | `border-red-500/20 bg-red-500/10 text-red-400` (error panel) | — | — | `text-red-400` |

**Card top hairline:** `bg-gradient-to-r from-transparent via-purple-500 to-transparent` for live and upcoming, and `via-white/10` for ended. This is defined in `STATUS_STYLES` in both list files.

### 2.5 Platform colours (`PLATFORM_META`, defined per file)

| Platform | Contests list | Homepage contest preview | Hackathons |
|---|---|---|---|
| LeetCode | yellow-400 | yellow-400 | — |
| Codeforces | blue-400 | blue-400 | — |
| CodeChef | orange-400 | orange-400 | — |
| AtCoder | teal-400 | teal-400 | — |
| HackerEarth | indigo-400 | indigo-400 | **emerald-400** |
| CS Academy | red-400 | red-400 | — |
| Code360 | rose-400 | rose-400 | — |
| GeeksforGeeks | green-400 | green-400 | — |
| HackerRank | green-400 | green-400 | — |
| TopCoder | cyan-400 | cyan-400 | — |
| NowCoder | **purple-400** | **sky-400** | — |
| Toph | **purple-400** | **emerald-400** | — |
| Yukicoder | **pink-400** | **fuchsia-400** | — |
| Devfolio / Devpost / Unstop | — | — | violet-400 / blue-400 / pink-400 |
| Fallback | purple-400 | purple-400 | purple-400 |

Each entry supplies `text-*`, `bg-*` (dot), a logo path, and a `pill` (`border-X-500/30 bg-X-500/10 text-X-400`). **Inconsistencies** are in bold; see the UI/UX audit.

### 2.6 Shadows and glows

| Token (de facto) | Value | Used by |
|---|---|---|
| Card hover glow | `hover:shadow-[0_8px_32px_rgba(140,69,255,0.14)]` | Contest/hackathon cards |
| Panel elevation | `shadow-[0_20px_80px_rgba(0,0,0,0.35)]` | Calendar |
| Dropdown elevation | `shadow-[0_18px_60px_rgba(0,0,0,0.55)]` | Dropdown menus |
| Modal elevation | `shadow-[0_24px_90px_rgba(0,0,0,0.6)]` | Modal |
| Focus ring (input) | `focus:shadow-[0_0_0_4px_rgba(140,69,255,0.08)]` | Search input |
| Live dot glow | `shadow-[0_0_10px_rgba(239,68,68,0.8)]` | Live status |
| Ambient glows | `h-[420px] w-[420px] bg-purple-700/20 blur-[120px]` (top centre), `h-[320px] w-[320px] bg-[#8C45FF]/10 blur-[120px]` (bottom right) | List-page backgrounds |

### 2.7 Focus states

- **Only the search input** has an explicit focus style: border `purple-500/50`, background `/0.06`, and a 4px purple ring.
- Buttons and links rely on the **browser default outline**. None of them define `focus-visible` styles. See the audit.

---

## 3. Typography

| Item | Value |
|---|---|
| Family | `font-rubik` → `['Rubik', 'sans-serif']` (`tailwind.config.js`). It's applied on the section root. How the Rubik font file is loaded is **[Unverified]** (the `index.html` head was flattened). If it isn't loaded, the browser falls back to the system sans-serif. |
| Weights used | `font-medium` (500), `font-semibold` (600), `font-bold` (700). |

### 3.1 Observed type scale

| Use | Classes | Size |
|---|---|---|
| Section title (list pages) | `text-2xl font-bold text-white` (hackathons `text-xl sm:text-2xl`) with an accent word `text-purple-500` | 24px |
| Modal title | `text-2xl font-bold leading-snug` (hackathon `text-xl sm:text-2xl`) | 20–24px |
| Calendar month | `text-xl` (collapsed) / `text-2xl` (expanded) `font-bold` | 20–24px |
| Empty-state heading | `text-lg font-semibold text-white` | 18px |
| Contest card title | `text-[1rem] font-semibold leading-6`, 2-line clamp, fixed `h-12` | 16px |
| Hackathon card title | `text-sm font-semibold leading-6`, 2-line clamp | 14px |
| Body / modal description | `text-sm leading-6 text-white/45` | 14px |
| Card description | `text-xs leading-5 text-white/45`, 2-line clamp | 12px |
| Controls | `text-sm font-semibold` (dropdowns, search) | 14px |
| Buttons (small) | `text-xs font-semibold` / `text-[0.72rem]` | 11.5–12px |
| Eyebrow label | `text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-purple-400` | 10.4px |
| Platform label | `text-[0.7rem] font-semibold uppercase tracking-[0.13em]` (contest) / `tracking-[0.15em]` (hackathon) / `tracking-[0.18em]` (modal) | 11–11.5px |
| Field label | `text-[0.64rem] font-semibold uppercase tracking-wider text-white/35` | 10.2px |
| Status badge | `text-[0.62rem]–[0.64rem] font-bold uppercase tracking-wider/widest` | ~10px |
| Calendar pill | `text-[0.68rem]` (expanded) / `text-[0.58rem]` (compact) / `text-[0.48rem]` (mobile hackathon) | 7.7–11px |
| Footnote | `text-xs text-white/25–35`, `text-[0.65rem]–[0.68rem]` | 10–12px |

**Patterns**
- Uppercase is reserved for labels, eyebrows, badges and weekday headers. It always comes with wide tracking (`0.13em`–`0.22em`).
- Body text is sentence case.
- The two-tone headline (white + purple word) is a recurring signature.
- Hero `h2` sizes are **[Unverified]**.

---

## 4. Spacing and layout

| Item | Value |
|---|---|
| Max content width | `max-w-7xl` (1280px). Contests: `2xl:max-w-[1880px] min-[2200px]:max-w-[2160px]`. Hackathons: `2xl:max-w-[1740px]`. Wrapper `mx-auto`. |
| Section padding | Contests: `px-5 py-20 md:px-8 lg:px-10`. Hackathons: `px-3 py-14 sm:px-5 sm:py-20 md:px-8 lg:px-10`. |
| Section min height | `min-h-screen`, `relative overflow-hidden` (contains glow blobs). |
| Filter row | `mb-8 grid gap-3 md:grid-cols-12`: search `md:col-span-8`, each dropdown `md:col-span-2`. Control height `h-[46px]`. |
| Main grid | `grid gap-6 xl:grid-cols-3 2xl:gap-8`. Calendar 1 col / cards 2 cols (swaps to 2/1 when expanded). |
| Card grids | `gap-5 sm:grid-cols-2 2xl:grid-cols-3 2xl:gap-6` (contest). `gap-4 sm:gap-5 sm:grid-cols-2 2xl:grid-cols-3` (hackathon). |
| Card padding | Contest `p-5 2xl:p-6`, `min-h-[340px]`. Hackathon `p-3 sm:p-4`, `min-h-[285px]`. |
| Inner rhythm | `mt-2`, `mt-3`, `mt-4`, `mt-6`. Action row `border-t pt-3`. |
| Header height | **[Unverified]**. It's sticky per the architecture review; exact height isn't readable. |

### Border radius scale (observed)

| Radius | Use |
|---|---|
| `rounded-full` | Badges, dots, today circle, close button, count chips |
| `rounded-lg` (8px) | Calendar pills, hackathon chips |
| `rounded-xl` (12px) | Small buttons, dropdown items, inset meta box, mini logo |
| `rounded-2xl` (16px) | **Default**: cards, inputs, dropdown triggers/menus, logo tiles, banners, CTA |
| `rounded-3xl` (24px) | Empty/error panels |
| `rounded-[28px]` | Calendar panel, modal |
| `rounded-[26px]` | Contact textarea *(class visible in export)* |

**Borders:** the default is `border border-white/10`. Subtle variants: `/[0.07]`, `/[0.08]`. Dividers: `border-b border-white/10`, `border-t border-white/[0.08]`.

---

## 5. Gradients and effects

| Effect | Implementation |
|---|---|
| Card gradient | `bg-gradient-to-br from-white/[0.03] to-purple-950/20` |
| Status hairline | `absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent` |
| Banner scrim | `bg-gradient-to-t from-black/30 via-transparent to-transparent` |
| Glow blobs | Absolutely positioned circles with `blur-[120px]` in a `pointer-events-none absolute inset-0` layer |
| Glass | Translucent white fills (`white/[0.03–0.06]`) on near-black. `backdrop-blur-sm` on the modal overlay only. |
| Animated grid | `Squares` canvas: 40px cells, 1px stroke (`borderColor` prop, default `#999`), hover fill, scrolling via rAF, vignette |
| Hero character | Rive `redigen_1.riv`, state machine with Mouse X/Y eye tracking (desktop ≥1024px only) |
| Legacy CTA | `.animated-button` (button.css): pill, 2px `#622bff` ring, circle fill on hover, arrow swap, cubic-bezier(0.23,1,0.32,1) |

---

## 6. Motion

| Pattern | Classes / values |
|---|---|
| Hover lift | `transition-all duration-300 hover:-translate-y-1` (cards) |
| Logo zoom | `group-hover:scale-110` (logos), `group-hover:scale-105` (banners), `group-hover:scale-[1.02]` (hackathon banner) |
| Title tint | `group-hover:text-purple-300` |
| Icon button | `hover:scale-110 hover:text-purple-300 duration-200` |
| Layout morph | `transition-all duration-500 ease-out` (calendar expand, grid column changes) |
| Loading | `animate-pulse` (skeletons), `animate-spin` (load-more spinner `border-2 border-purple-500/30 border-t-purple-400`) |
| Counters | `CountUp`: 1400ms, cubic ease-out, starts at 25% visibility |
| Typewriter | Platform names in the hero (`typewriter-effect`) |
| Rive / Lottie | Cat run (homepage contests), hero eyes, Lottie loops (hackathons, contact, bug bounty) |
| Marquee | Platform logos are duplicated (`[...platforms, ...platforms]`). The animation CSS is **[Unverified]**. |

`prefers-reduced-motion` **is not respected anywhere** [Verified].

---

## 7. Responsive breakpoints (summary)

These are Tailwind defaults (sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1536), plus an arbitrary `min-[2200px]`. JavaScript also checks `matchMedia("(min-width: 80rem)")` (=1280, xl) and `innerWidth >= 1024`. The details are in [RESPONSIVE_DESIGN.md](./RESPONSIVE_DESIGN.md).

---

## 8. Existing tokens vs proposed tokens

| | Existing | Proposed (not implemented) |
|---|---|---|
| Colours | Inline Tailwind classes and hex literals | `theme.extend.colors` entries: `ch.bg #020202`, `ch.surface #050505`, `ch.menu #080808`, `ch.accent #8C45FF`, `ch.cta #622bff`, `ch.deep #2C114A` |
| Shadows | Arbitrary values | `boxShadow.card-hover`, `panel`, `menu`, `modal`, `focus` |
| Radii | `2xl`, `[28px]` | `borderRadius.panel: 28px` |
| Status / platform | Duplicated `STATUS_STYLES`, `PLATFORM_META` | A single shared module |
| Type | Ad-hoc `text-[0.64rem]` etc. | A named micro-scale (`label`, `eyebrow`, `badge`) |

---

## 9. Homepage product story (2026-11-28)

The homepage is a product launch page, not a listing page. Listing, filtering and calendars live on `/contests` and `/hackathons`.

### 9.1 Narrative and section hierarchy

| # | Section (component) | Question it answers | Heading |
|---|---|---|---|
| 1 | Hero (`LandingComponent`) | What is ContestHunt? | H1 "Discover Upcoming Coding Contests and Hackathons" (the only H1) |
| 2 | App showcase (`AppShowcase`) | What does the app look like? | H2 "Your next challenge, wherever you are." |
| 3 | How it works (`HowItWorks`) | How does it help me? | H2 + H3 Discover / Keep track / Take part |
| 4 | Web discovery (`WebDiscovery`) | Where do I browse on the web? | H2 "Prefer browsing on a bigger screen?" + H3 per destination |
| 5 | Platforms (`PlatformCoveredMarquee`) | Where do listings come from? | H2 "Events from the platforms you already use" |
| 6 | Closing CTA (`ClosingCta`) | How do I get started? | H2 "Find your next contest. Then go win it." |

### 9.2 Principles

- Fewer words, real product visuals. Every claim must be visible in the app screenshots or the website code.
- One primary action per group. Hero: web primary, app secondary. App and closing sections: Google Play primary.
- No numerical claims on the homepage until CONTENT-001 verifies them. No emoji. Icons only where they carry meaning (play, arrow).
- Do not imply affiliation with listed platforms (explicit note under the logo grid).

### 9.3 Typography and spacing

- Rubik throughout. Display H2 (`DISPLAY_H2_CLASS`): `text-[1.875rem] sm:text-4xl lg:text-5xl`, `leading-[1.1]`, `tracking-[-0.02em]`, one `text-purple-500` accent phrase where it helps.
- Eyebrow (`EYEBROW_CLASS`): `text-xs uppercase tracking-[0.18em] text-purple-400/90` above each section heading.
- Body copy `text-[0.9375rem] leading-7 text-white/55–65`, max width ~28–32rem.
- Story sections use `py-20 md:py-28` (closing `py-24 md:py-32`) and the shared gutter `px-5 sm:px-8 lg:px-10`, container `max-w-7xl`.

### 9.4 Colour and surfaces

- Backgrounds stay `#020202`; the hero keeps the `Squares` grid (`#020202` → `#2C114A`).
- Exactly one soft purple radial tint (behind the app devices) and one bottom fade to `#2C114A` in the closing section. No per-card gradients, no glows on components.
- Surfaces are separated by hairlines (`white/[0.06–0.08]`) rather than boxed cards. Device frames: `bg-[#0b0910]`, `ring-white/[0.09]`, `rounded-[2.4rem]`.

### 9.5 Mobile app showcase guidelines

- Use only real screenshots from `public/app-screens/` (720×1606 WebP exports of the 918×2048 originals). Never recreate or generate app UI.
- Keep the ratio: images carry `width`/`height` and `aspect-[720/1606]`. Cropping is allowed only in How it works (fixed 4:5 window, `object-position` chosen so the meaningful UI stays visible: platform grid, reminder confirmation, Open Site button).
- At most three devices in a composition. Explore is the hero device; only it loads eagerly.
- Available assets: `explore`, `hackathons`, `platform-leetcode` (showcase); `contests-platforms`, `contest-reminder`, `hackathon-detail` (steps).

### 9.6 Desktop character preservation rule (strict)

The purple-haired Rive character in the hero (`/redigen_1.riv`, `State Machine 1`, `View Model 1`, Mouse X/Y eye tracking, `Fit.Cover` layout, rendered only when `innerWidth >= 1024`) must not be removed, replaced, recoloured, restyled or shown on mobile/tablet. Only the composition around her (copy, CTAs, spacing) may change. The text overlay must stay `pointer-events-none` (interactive children opt back in) so tracking keeps working.

### 9.7 Responsive behaviour

- Hero: below `lg` the text is in normal flow (compact, no character, ~600px tall at 375px); from `lg` it overlays the left 5/12 of a `100vh` hero.
- App showcase: below `md` a horizontal scroll-snap strip with the Explore device centred first (`.app-strip` padding in `index.css`); from `md` a composed trio, centre device forward and side devices lowered.
- How it works: one column below `md`, three columns from `md`.
- Web discovery: stacked below `lg`, 4/8 split from `lg`. Platform grid: 3 / 4 / 6 columns.

### 9.8 Motion

- `data-reveal` elements fade/rise 18px once when they enter the viewport (`useReveal`). Content is visible by default and in prerendered HTML; the hidden start state applies only after JS adds `reveal-ready` to `<html>`.
- App showcase side devices drift up to 22px with scroll (`--drift`, md+ only, rAF-throttled).
- Hover: arrow nudge on discovery links, 2% zoom on step crops, logo colour restore.
- `prefers-reduced-motion: reduce` disables reveals, drift and hover zoom. The platform marquee animation was removed. The Rive character animation is untouched.

---

## 10. Content, platform and event pages (2026-11-28)

New pages reuse the homepage vocabulary: near-black page, white H1 with one purple accent word, eyebrow labels, hairline dividers instead of cards, purple solid/tint pill buttons, and no glow.

### 10.1 Shared recipes (`src/components/homepage/ui.ts`)

| Token | Use |
|---|---|
| `PAGE_SHELL_CLASS` | Page shell under the fixed header: `bg-[#020202] px-5 sm:px-8 lg:px-10 pt-24 md:pt-28 pb-20 md:pb-28 font-rubik` |
| `PAGE_H1_CLASS` | Content-page H1: `text-[2rem] sm:text-[2.5rem] lg:text-5xl`, `leading-[1.08]`, `tracking-[-0.025em]` |
| `CONTENT_H2_CLASS` | Section heading: `text-lg sm:text-xl font-semibold` |
| `BODY_TEXT_CLASS` | Body copy: `text-[0.9375rem] leading-7 text-white/60` |
| `TEXT_LINK_CLASS` | Inline link: purple-400, underline on hover, shared focus ring |
| `FOCUS` | The one focus-visible ring (`outline-2 outline-offset-2 outline-purple-400`) |
| `BTN_SOLID` / `BTN_TINT` | Primary / secondary pill actions (unchanged) |
| `CONTACT_EMAIL`, `PLAY_STORE_URL` | Verified constants, never retyped |

Widths: articles `max-w-3xl` (≈ 65–75 characters per line), platform and event pages `max-w-5xl`, listings keep `max-w-7xl`.

### 10.2 Components (`src/components/shared/`)

- `Breadcrumbs` — text-only trail, `/` separators, current item `aria-current="page"`.
- `StatusPill` — live = red, upcoming = purple, ended = faded white (same as `STATUS_STYLES` on listings), always with a text label.
- `EventRow` — one event per hairline row: name, then "Starts/Ends … IST · duration · mode". Whole row is the link.
- `ShareButton` — Web Share API, clipboard fallback, inline `aria-live` feedback (no `alert()`).
- `ListingLead` / `ListingGuide` — one paragraph under a listing H1; an editorial `<dl>` guide **below** the listings (statuses, finding events, taking part, platform links). Discovery UI always stays above the fold.

### 10.3 Content rules for data-driven pages

- Show a field only when the API provides it; never print "N/A". Prize and location appear only when present; contests never show mode/location (the API has none for contests).
- Organiser descriptions are labelled "From the organiser's listing on {platform}", cleaned of Markdown, HTML and emoji, and cut at ~900 characters with a link to the full text.
- Times render in IST in prerendered HTML and switch to the viewer's time zone after hydration, with a caption saying which.
- Banner images (hackathons only) use a fixed `aspect-[16/7]` box and hide themselves if they fail to load.

### 10.4 Global footer

- Layout: brand (logo + wordmark → `/`, one-line description, contact e-mail, "On the web and Android · iOS coming soon") | **Discover** (Home, Coding Contests, Hackathons, Bug Bounties) | **Company** (About ContestHunt, Contact us → `/about#contact`, Privacy).
- Signature bar: `© {current year} ContestHunt · contesthunt.in` and "Made in India. Powered by Miraidyo." with "India" and "Miraidyo" in purple-400. No emoji, no flag. "Miraidyo" is plain text (no verified website).
- Column labels are `<p>` labels inside labelled `<nav>`s, so footer text never enters the page heading outline.
- Responsive: brand full width then the two link columns side by side on mobile; 6/3/3 columns from `md`, 5/·/3/3 from `lg`. Links are ≥ 40px tall.
- No Terms link until a Terms page exists (CONTENT-004).

### 10.5 Navigation

- Header: Home, Contests, Hackathons. Bug Bounties left the primary nav (SEO-012) and stays in the footer. "Contests"/"Hackathons" stay highlighted on their platform and event pages; `aria-current="page"` is set only on the exact route.
