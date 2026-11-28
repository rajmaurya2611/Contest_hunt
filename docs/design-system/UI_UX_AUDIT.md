# ContestHunt — UI/UX Audit

Priorities: **P1** fix before building new pages · **P2** fix during consolidation · **P3** nice to have.
Contrast values are calculated estimates against `#020202` (and against the card surface, which is nearly identical). Verify them with a contrast tool on the rendered UI.

## 1. Visual strengths (preserve these)

- A coherent **dark + neon-purple** identity used consistently on listing pages: one accent hue, translucent glass surfaces, soft glows.
- A clear **status language**: red glowing dot for live, purple for upcoming, faded white for ended. It's applied to badges, pills, hairlines and modal text.
- **Platform colour coding** with logos and dot fallbacks that make cross-platform scanning fast.
- **Robust cards:** fixed-height title and description areas keep grids aligned. Optional fields never render empty rows.
- Thoughtful **calendar interaction**: expand/collapse, "+N more" focuses the day, a today marker.
- **Loading, empty and error states exist everywhere**, and failures degrade gracefully (the cards still work if the calendar fails).
- Distinctive **brand moments**: Rive cat, eye-tracking hero, Lottie, animated grid.

## 2. Design inconsistencies

| ID | Issue | Evidence | Priority |
|---|---|---|---|
| D-1 | Platform colours differ by file: NowCoder (purple vs sky), Toph (purple vs emerald), Yukicoder (pink vs fuchsia), HackerEarth (indigo in contests vs emerald in hackathons) | `PLATFORM_META` ×4 | P2 |
| D-2 | Contest card (`p-5`, 340px, 16px title) and hackathon card (`p-3/4`, 285px, 14px title, `h4`) use different scales | list files | P3 (intentional differences are fine, but document them) |
| D-3 | Status badge styles vary: contests have a dot, `text-[0.64rem]`, `tracking-wider`. Hackathon cards have no dot, `text-[0.62rem]`, `tracking-[0.14em]`. | cards | P2 |
| D-4 | Page max widths differ: contests `2xl:1880 / 2200:2160`, hackathons `2xl:1740` | sections | P3 |
| D-5 | Section padding differs (`px-5 py-20` vs `px-3 py-14 sm:…`) | sections | P3 |
| D-6 | Two CTA languages: the Tailwind purple tint pill vs the legacy `.animated-button` (`#622bff`, solid circle fill) | `button.css` | P2 |
| D-7 | Brand hex drift: `#8C45FF`, `#622bff`, Tailwind `purple-500` (#a855f7) all act as "the" purple | various | P2 |
| D-8 | Load-more button: purple tint (contests) vs neutral (hackathons) | list files | P3 |
| D-9 | Loading indicator for counts: `—` vs `…` | dropdowns | P3 |
| D-10 | Brand naming: "ContestHunt" vs "Contest Hunt" (split logo) vs "Contest Calendar" in share text | header, share | P2 |

## 3. Accessibility issues

| ID | Issue | Evidence | Impact | Priority |
|---|---|---|---|---|
| A-1 | **Low-contrast text:** `text-white/35` (~4.3:1), `/30` (~3.5:1), `/25` (~2.8:1) and `/20` are used for labels, counts, footnotes and placeholders. Small text needs 4.5:1. | many | WCAG 1.4.3 failures for `/30` and below; `/35` is borderline | **P1** |
| A-2 | **No visible custom focus style** on buttons, links, dropdown items or calendar pills. Default outlines may be hard to see on near-black, and several elements change only colour on hover. | all interactive elements | Keyboard users lose their place | **P1** |
| A-3 | **Custom dropdowns lack ARIA:** no `aria-haspopup`/`aria-expanded`, no `role="listbox"`/`option`, no arrow-key navigation. Escape and outside click do work. | `StatusDropdown`, `PlatformDropdown` | Screen reader / keyboard usability | **P1** |
| A-4 | **Search input has no label.** The placeholder is the only label. | list files | 1.3.1 / 4.1.2 | **P1** |
| A-5 | **Modal:** the contest modal has `role="dialog" aria-modal aria-label`; the **hackathon modal has none**. Neither traps focus, returns focus to the trigger, or closes on Escape. | modals | Keyboard trap / lost focus | **P1** |
| A-6 | **The calendar surface is a clickable `div`** (toggles expand) and isn't keyboard accessible. Clicking anywhere on the panel toggles layout unexpectedly. | `ContestCalendar` | Unexpected behaviour | P2 |
| A-7 | **No heading hierarchy:** pages have no `h1`. Section titles are `h3`. The hackathon card title is `h4` while the contest card is `h3`. | see SEO audit | AT navigation, SEO | **P1** |
| A-8 | **`prefers-reduced-motion` is ignored:** continuous canvas grid, Rive, Lottie, typewriter, marquee, hover lifts. | `Squares.tsx`, homepage | Vestibular disorders (2.3.3, AAA; 2.2.2 pause control for auto-moving content) | **P1** |
| A-9 | **Tiny text:** calendar pills down to `0.48rem` (7.7px) on mobile hackathons, `0.58rem` compact. | calendar | Legibility | P2 |
| A-10 | **Touch targets:** icon-only external/share controls have no padding (icon box 23–25px). Calendar pills ~20px tall. | cards | Below the 44px guideline (WCAG 2.5.8 needs at least 24px) | P2 |
| A-11 | **Share uses `window.alert`** for feedback. | share functions | Jarring; not announced politely | P3 |
| A-12 | Live counts and load-more have `aria-live="polite"` (contests) ✅. Hackathons have no live region. | list files | — | P3 |
| A-13 | Alt text: logos use the platform label (fine); decorative canvases/animations have no `aria-hidden` *(unverified for Rive/Lottie wrappers)*. | — | Noise for screen readers | P3 |

## 4. Component duplication

- **Duplicated across the 2 list files:** `ContestCard`, `ContestCalendar`, `CalendarPill`, `ContestDetailsModal`, `StatusDropdown`, `PlatformDropdown`, `SmallPlatformLogo`, `PlatformLogo`, skeletons, 4 icons, `STATUS_STYLES`.
- **Also in the homepage previews:** `PLATFORM_META` (×4), share and Google Calendar helpers (×4), formatters.
- Two bug-bounty components with the same content.
- **Risk:** visual drift (already visible in D-1 and D-3), and every style fix must be applied 2–4 times.

## 5. UX problems

| ID | Issue | Priority |
|---|---|---|
| U-1 | Event details live only in a modal with no URL, so they can't be shared or bookmarked. The share button shares the list page URL. | P1 (ties to SEO) |
| U-2 | Filters, search and calendar month aren't in the URL, so state resets on refresh or back navigation. | P2 |
| U-3 | Relative times ("in 2d 3h") don't refresh while the page is open. Absolute times show the viewer's local time without a timezone label. | P2 |
| U-4 | xl linked-scroll panels hijack the wheel. Page scroll only resumes when both panels hit their ends, which can feel "stuck". | P2 |
| U-5 | Unknown routes render a blank page with no header or footer, and no 404 page. | P1 |
| U-6 | `/bug-bounties` is a dead end (empty state only, no alternative CTA). | P2 |
| U-7 | Hard-coded homepage stats ("25+ platforms" while 17 are listed). | P2 (trust) |
| U-8 | Clicking the calendar background toggles expand. Accidental layout jumps. | P3 |
| U-9 | The contact form relies on `mailto:`, which fails silently without a configured mail client. | P3 |

## 6. Recommended improvements (no redesign)

| Priority | Recommendation |
|---|---|
| P1 | Raise minimum text opacity for readable text to `white/50` (labels/meta) and keep `/35` and below for decorative use only. |
| P1 | Add one focus-visible style everywhere: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#020202]`. |
| P1 | Give dropdowns listbox semantics and arrow-key support, give the search an `aria-label` or visually hidden label, give both modals dialog semantics with focus trap, focus return and Escape to close. |
| P1 | Add one `<h1>` per page, then `h2`/`h3` in order, and give card titles the same level on both pages. |
| P1 | Respect `prefers-reduced-motion`: pause `Squares`, Rive, Lottie, marquee and typewriter, and drop the hover translate. |
| P2 | Consolidate `PLATFORM_META`, `STATUS_STYLES`, cards, calendar, modal and dropdowns into shared modules ([AI_DESIGN_GUIDE](./AI_DESIGN_GUIDE.md) §5). |
| P2 | Add Tailwind theme tokens for the brand hexes, shadows and `28px` radius ([DESIGN_SYSTEM §8](./DESIGN_SYSTEM.md#8-existing-tokens-vs-proposed-tokens)). |
| P2 | Pick one primary CTA style (the tint pill), and either retire `.animated-button` or document it as the hero-only CTA. |
| P2 | Give icon buttons a 40–44px hit area (`p-2` + `-m-2` keeps the visual size). Use a minimum 0.65rem pill text. |
| P2 | Label times with their timezone ("IST") and refresh countdowns every minute. |
| P3 | Replace `alert()` with an inline toast that uses `aria-live`. Unify the count placeholder and load-more style. |
