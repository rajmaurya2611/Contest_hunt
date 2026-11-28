# ContestHunt — Responsive Design

## 1. Breakpoints actually used

| Breakpoint | Source | Where |
|---|---|---|
| `sm` 640px | Tailwind default | Card grids → 2 cols. Hackathon spacing/labels. Calendar pill details. |
| `md` 768px | Tailwind default | Filter row becomes 12-col. Section padding `md:px-8`. Calendar `md:p-5`. Banner `md:h-[150px]`. |
| `lg` 1024px | Tailwind default | Section padding `lg:px-10` |
| `innerWidth >= 1024` | JS (`landingComponent.tsx`) | Desktop-only Rive eye-tracking layer |
| `xl` 1280px (= `80rem`) | Tailwind + JS `matchMedia("(min-width: 80rem)")` | **Layout mode switch:** calendar/cards side by side with inner scroll panels. IntersectionObserver root. Hackathon auto-fill. |
| `2xl` 1536px | Tailwind default | Card grid → 3 cols. Wider max-widths. Larger gaps and padding. |
| `min-[2200px]` | Arbitrary (contests only) | 6-col layout (calendar 2 / cards 4), `max-w-[2160px]` |

No custom `screens` are configured in `tailwind.config.js`.

## 2. Behaviour by viewport

| Viewport | Header | Listing layout | Calendar | Cards |
|---|---|---|---|---|
| **Small mobile (<640)** | Hamburger → Drawer `min(320px, 85vw)` *(switch breakpoint unverified)* | Stacked: filters (full-width, stacked), calendar, then cards. **Window scroll.** | Compact: single-letter weekdays, 2 pills/day. Hackathons hide pill logos/time/count and shorten buttons to "Prev"/"Next". | 1 column. Hackathon card `p-3`, banner 116px, chips wrap. |
| **Mobile/tablet (640–767)** | as above | Same stack | Pill details visible (hackathon) | 2 columns |
| **Tablet (768–1279)** | [Unverified] | Filter row on one line (8/2/2) | Full width, above the cards | 2 columns |
| **Desktop (1280–1535)** | Desktop nav | `xl:grid-cols-3`. Calendar 1 + cards 2. Expanding the calendar swaps to 2 + 1. Fixed height `calc(100vh-260px)`, `min-h-[560px]`. **Inner panels scroll with linked wheel hand-off.** | Side panel | 2 cols (1 when calendar expanded) |
| **Large (1536–2199)** | Desktop nav | Height `calc(100dvh-240px)` (contests) / `calc(100vh-230px)` (hackathons), `min-h-[680px]`, `gap-8` | Side panel | 3 cols (1 when expanded) |
| **Ultra-wide (≥2200, contests only)** | — | 6-col grid. Calendar 2 / cards 4 (3/3 expanded). | — | 3 cols (2 expanded) |

## 3. Typography scaling

There is almost no fluid type. Changes are step-based:
- Hackathon section title `text-xl sm:text-2xl`. Modal title `text-xl sm:text-2xl`.
- Calendar month title changes with **expanded state**, not viewport (`text-xl` / `text-2xl`).
- Hackathon calendar pill `text-[0.48rem]` on mobile. **This is 7.7px, below legible size.**

## 4. Overflow handling

- Text: `truncate`, `line-clamp-2`, `min-w-0` used throughout. Fixed-height title/description areas (`h-12`, `h-10`) keep card heights equal.
- Panels: `.contest-hidden-scrollbar` hides scrollbars on the inner scroll areas and the modal.
- Sections: `overflow-hidden` clips the glow blobs.
- Modal: `max-h-[90vh]` or `calc(100dvh-1.5rem)` with an internal scroll.

## 5. Hidden or rearranged elements

| Element | Rule |
|---|---|
| Rive hero character | Rendered only when `innerWidth >= 1024` (unchanged by the 2026-11-28 homepage redesign; never shown below `lg`) |
| Header "Bug Bounties" | Removed from header (desktop and drawer) on 2026-11-28; footer only |
| Footer columns | Brand full width + 2 link columns below `md`; 12-col grid from `md` (DESIGN_SYSTEM.md §10.4) |
| Event page actions | Stacked full-width pills below `sm`, inline row from `sm` |
| Event key details | 1 column below `sm`, 2 from `sm`, 3 from `lg` |
| Homepage app showcase | Snap-scroll strip below `md`, composed three-device layout from `md` (see DESIGN_SYSTEM.md §9.7) |
| Calendar pill time | Hidden when compact. Hackathons also hide it below `sm`. |
| Calendar day count chip (hackathons) | `hidden sm:inline-flex` |
| "+N more" (hackathons) | "+N" on mobile, "+N more" from `sm` |
| Month nav labels (hackathons) | "Prev"/"Next" on mobile, full labels from `sm` |

## 6. Rules for new pages

1. Design mobile first. Single column below `sm`.
2. Use only `sm` / `md` / `xl` / `2xl` (plus `min-[2200px]` only on dense listing pages).
3. Don't introduce inner-scroll panels below `xl`. Detail and info pages should use page scroll at every size.
4. Keep the section padding scale: `px-3 sm:px-5 md:px-8 lg:px-10`, `py-14 sm:py-20`.
5. Don't go below `text-[0.65rem]` (≈10.4px) for any readable text on new pages.
