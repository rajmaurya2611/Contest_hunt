# ContestHunt — Page Templates

> **Status (2026-11-28):** Templates B, C/D (merged into one event page) and E are **implemented**; see "Implemented templates" below and [DESIGN_SYSTEM.md §10](./DESIGN_SYSTEM.md#10-content-platform-and-event-pages-2026-11-28). Template A (`/hackathons/online`-style pages) is **not** implemented (SEO-015 deferred). The original proposals below are kept for history; where they differ, the implemented version wins.
>
> The rest of this note describes the original proposal. Each template is composed from existing visual patterns in [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) and [COMPONENT_CATALOG.md](./COMPONENT_CATALOG.md).
>
> URLs follow the SEO plan in [../seo/KEYWORD_MAPPING.md](../seo/KEYWORD_MAPPING.md). For example, platform pages are `/contests/{platform}`, not `/platforms/{x}`. Hackathon pages use the matching `/hackathons/...` paths.
>
> Show only fields the API actually provides. Never render empty rows; existing cards already follow this rule.

## Existing composition patterns (observed)

**Every page:** `HeaderComponent` → one or more `<section>` blocks → `Footer`.

**Listing section shell [Verified]:**
```text
<section class="relative min-h-screen overflow-hidden bg-[#020202] px-5 py-20 md:px-8 lg:px-10 font-rubik">
  glow layer (purple-700/20 top-centre, #8C45FF/10 bottom-right, blur-[120px])
  <div class="relative z-10 mx-auto max-w-7xl …">
    filter row (12-col: search 8 / status 2 / platform 2)
    main grid (xl: calendar 1 col | cards 2 cols), each an inner-scrolling panel at xl
    footnote line (text-xs text-white/25)
```

**Homepage order [Verified]:** Hero → Coding Contests preview → Platforms Covered → Trending Hackathons → Our Impact → Bug Bounties → Contact → Footer.

**Contact (homepage section, no standalone page) [text verified, layout unverified]:** a centred heading with a purple accent word, a sub-copy line, the email link, then a two-column layout (Lottie left, textarea and button right).

## Implemented templates (2026-11-28)

| Template | Route | File | Differences from the proposal |
|---|---|---|---|
| B Platform page | `/{type}/{platform}` | `src/pages/platformPage.tsx` | Hairline event rows (`EventRow`) instead of a card grid; no quick-facts counts beyond "Upcoming (n)"; no subscribe CTA; sibling platforms as text links. Only for reviewed profiles. |
| C/D Event page | `/{type}/{platform}/{id}-{slug}` | `src/pages/eventPage.tsx` | One page for contests and hackathons (platform segment for both). Key details as a hairline `<dl>`; banner only for hackathons; no `<details>` disclosure (no category/difficulty/tags data exists); related events as rows. |
| E Informational | `/about`, `/privacy` | `src/pages/about.tsx`, `src/pages/privacy.tsx` | No breadcrumbs; eyebrow + H1 + short sections in `max-w-3xl`. Contact is the `#contact` section of `/about`. |

**Homepage order (current):** see DESIGN_SYSTEM.md §9. The "Homepage order" line above is historical.

## Shared building blocks for all templates (proposed)

| Block | Built from existing styles |
|---|---|
| **Page shell** | Listing section shell above, with `py-14 sm:py-20` (hackathon spacing) |
| **Breadcrumbs** | `text-xs text-white/35`, links `hover:text-purple-300`, separator `text-white/20` "·" or "/", current page `text-white/60` |
| **Page hero** | Eyebrow (`text-[0.65rem] uppercase tracking-[0.22em] text-purple-400`) + **one `<h1>`** (white, with a `text-purple-500` accent word like "Upcoming **Contests**") + intro `text-sm leading-6 text-white/45 max-w-2xl` |
| **Content panel** | Calendar panel style: `rounded-[28px] border-white/10 bg-gradient-to-br from-white/[0.035] to-purple-950/20 p-5` |
| **Info box / meta grid** | Modal meta grid: `grid gap-3 rounded-2xl border-white/10 bg-white/[0.03] p-4 text-sm`, label `text-white/35`, value `text-white/70 font-medium` |
| **Primary CTA** | "Add Calendar" style (purple tint pill `rounded-2xl`) |
| **Secondary CTA** | Neutral `rounded-xl border-white/10 bg-white/[0.04] text-white/60 hover:border-purple-500/30` |
| **Related links** | A grid of small cards (`rounded-2xl border-white/10 bg-white/[0.03] p-4`) with a platform logo and label |
| **FAQ** | Native `<details>/<summary>` styled like content panels, so it works without JS (progressive disclosure) |

---

## Template A: SEO landing page (e.g. `/contests`, `/hackathons`, `/hackathons/online`)

| # | Section | Notes |
|---|---|---|
| 1 | Breadcrumbs | Home › Contests |
| 2 | Page hero | H1 + 2–3 sentence intro (timezone, update frequency, platforms) |
| 3 | Filter row | Reuse search + `StatusDropdown` + `PlatformDropdown`. **Add a visible platform link list** (pills linking to platform pages). |
| 4 | Primary content | Existing calendar + card grid (unchanged behaviour) |
| 5 | Featured / live now | Optional strip of live cards before the grid |
| 6 | Supporting info | 1–2 content panels ("How ContestHunt works", "Subscribe to the calendar") |
| 7 | FAQ | Only real questions; `<details>` |
| 8 | Related pages | Platform pages, opposite listing (contests ↔ hackathons) |
| 9 | Footer | |

**Responsive:** sections 3–4 keep the current behaviour. Text sections cap at `max-w-3xl` for readable line length.

## Template B: Platform page (e.g. `/contests/codeforces`)

| # | Section | Notes |
|---|---|---|
| 1 | Breadcrumbs | Home › Contests › Codeforces |
| 2 | Platform identity | 48px `PlatformLogo` + platform label (uppercase, platform colour from `PLATFORM_META`) + H1 "Upcoming Codeforces contests" + short factual description + outbound "Official site" secondary link |
| 3 | Quick facts | Meta grid: upcoming count, next contest start, typical formats *(only where verified)* |
| 4 | Live / upcoming events | Card grid filtered to the platform (reuse `ContestCard`); calendar optional |
| 5 | Subscribe | Primary CTA (calendar), once feeds exist |
| 6 | Platform-specific info | Content panel; collapsible "Contest formats" |
| 7 | Related platforms | 3–5 logo link cards |
| 8 | Footer | |

**Platform colour usage:** keep accents limited to the platform's label/dot colour. Page chrome stays purple.

## Template C: Contest detail page (e.g. `/contests/codeforces/{id}-{slug}`)

Layout: a single column, `max-w-3xl`, inside the page shell. This is the modal content promoted to a page.

| # | Section | Source |
|---|---|---|
| 1 | Breadcrumbs | Home › Contests › {Platform} › {Contest} |
| 2 | Header card | Panel with status hairline, `PlatformLogo` (or `ContestVisual` banner), platform label, status badge, **H1** contest title (`text-2xl sm:text-3xl font-bold`) |
| 3 | Timing | Meta grid: Starts, Ends (absolute, **with explicit timezone**), Duration, countdown ("Starts in …" in the status colour) |
| 4 | Primary actions | "Register on {Platform}" (primary purple pill + `ExternalLinkIcon`), "Add Calendar" (secondary), Share icon |
| 5 | Description | `text-sm leading-6 text-white/45` cleaned excerpt + "Read more on {Platform}" |
| 6 | More details (progressive disclosure) | `<details>`: category, difficulty, tags, updated date |
| 7 | Related contests | 3–6 `ContestCard`s from the same platform |
| 8 | Footer | |

**Ended state:** ended badge, the hairline switches to `via-white/10`, the CTA becomes "View results on {Platform}", and a "Next contest" link appears.

## Template D: Hackathon detail page (e.g. `/hackathons/{id}-{slug}`)

| # | Section | Source |
|---|---|---|
| 1 | Breadcrumbs | Home › Hackathons › {Name} |
| 2 | Banner | `HackathonBanner` scaled up (`h-[180px] sm:h-[240px]`), same cover/contain logic |
| 3 | Title block | `PlatformMiniLogo` + organiser/platform label + status badge + **H1** |
| 4 | Participation | Mode chip (globe/pin) + Location chip (reuse hackathon card chips) |
| 5 | Dates | Meta grid: Starts, Ends, Duration, countdown. **Registration deadline only if the API adds it** (it doesn't exist today). |
| 6 | Primary CTA | "Register on {Platform}" + Add Calendar + Share |
| 7 | Description | Excerpt + link out |
| 8 | Prize / eligibility | Prize/Level chips **only if present**. Eligibility isn't in the API, so omit it. |
| 9 | Related hackathons | Grid of hackathon cards |
| 10 | Footer | |

## Template E: Informational page (About, How it works, Contact, Privacy)

| # | Section | Notes |
|---|---|---|
| 1 | Breadcrumbs | Home › About |
| 2 | Page hero | Eyebrow + H1 + lead paragraph |
| 3 | Body | `max-w-3xl`. `h2` `text-xl font-bold text-white mt-10`, `h3` `text-base font-semibold text-white/80`, paragraphs `text-sm sm:text-base leading-7 text-white/55`, links `text-purple-300 underline-offset-4 hover:underline`, lists `list-disc pl-5 marker:text-purple-400` |
| 4 | Callouts | Content panel style |
| 5 | Contact block | Reuse `ContactUs` (email + mailto form) |
| 6 | Last updated | `text-xs text-white/30` (legal pages) |
| 7 | Footer | |

Decorative animation should be **optional** on informational pages. Prefer the static glow layer over Rive/Lottie.

## Responsive considerations (all templates)

- **Mobile first:** single column. Cards are `grid-cols-1`, become 2 at `sm`, and 3 at `2xl`.
- **Panels:** don't copy the xl inner-scroll panels onto detail or informational pages. Use normal page scroll.
- **Content width:** keep the section padding scale (`px-3 sm:px-5 md:px-8 lg:px-10`).
- **Tap targets:** primary actions need a minimum height of 44px (see the audit).
