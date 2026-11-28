# ContestHunt — Design Guide for AI Coding Agents

Read this guide before creating or restyling any page. Pair it with [../architecture/AI_AGENT_GUIDE.md](../architecture/AI_AGENT_GUIDE.md) for code conventions.

## 1. Mandatory reading order

1. [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md): colours, type, radii, shadows, motion
2. [COMPONENT_CATALOG.md](./COMPONENT_CATALOG.md): what exists and where
3. [PAGE_TEMPLATES.md](./PAGE_TEMPLATES.md): structure for the page type you're building
4. [RESPONSIVE_DESIGN.md](./RESPONSIVE_DESIGN.md) and [UI_UX_AUDIT.md](./UI_UX_AUDIT.md): what not to repeat

## 2. Non-negotiables (preserve the identity)

- **Dark only.** Page background is `bg-[#020202]`. Modals use `#050505`, menus `#080808`. Never add light sections or white cards.
- **Purple is the only brand accent.** Use `purple-300/400/500`, tints of `purple-500/10` and `/15`, borders `purple-500/30`, and glows with `#8C45FF`. Don't introduce blue, green or other accents for UI chrome. Platform colours are only for platform labels and dots.
- **Status colours are fixed:** live = red (with a glowing dot), upcoming = purple, ended = faded white. Take them from `STATUS_STYLES`.
- **Surfaces are glass:** `border border-white/10` + `bg-gradient-to-br from-white/[0.03] to-purple-950/20` (cards) or `bg-white/[0.04]` (controls).
- **Radius:** `rounded-2xl` is the default, `rounded-[28px]` for large panels/modals, `rounded-full` for badges, `rounded-xl` for small buttons.
- **Font:** `font-rubik` on the section root.
- **Headline signature:** white text with one `text-purple-500` accent word.
- **Two surface styles, by page type:** listing cards keep the glass card above; the homepage and all content/platform/event pages use hairline dividers and no cards ([DESIGN_SYSTEM.md §9–10](./DESIGN_SYSTEM.md#10-content-platform-and-event-pages-2026-11-28)). Reuse `src/components/homepage/ui.ts` recipes and `src/components/shared/*` before writing new classes.
- **No emoji, no unverified numbers, no decorative flags** anywhere in UI copy (including the footer signature).
- **Section shell:** `relative min-h-screen overflow-hidden bg-[#020202] px-3 py-14 sm:px-5 sm:py-20 md:px-8 lg:px-10` + the glow layer + `relative z-10 mx-auto max-w-7xl`.

## 3. Reuse before creating

| Need | Use |
|---|---|
| Header / footer | `HeaderComponent`, `Footer` from `components/homepage/` (already exported) |
| Contest card, hackathon card, calendar, modal, dropdowns, skeletons, status/platform metadata | Currently **file-local**. Don't create a third copy. Extract them into a shared module as a deliberate, reviewed refactor (see §5), then import. |
| Button styles | Primary: `rounded-2xl border border-purple-500/30 bg-purple-500/10 px-4 py-2.5 text-xs font-semibold text-purple-300 hover:bg-purple-500/15`. Secondary: `rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white/60 hover:border-purple-500/30 hover:text-white`. |
| Icons | Existing inline SVGs (`CalendarPlusIcon`, `ExternalLinkIcon`, `ShareIcon`, `ChevronDownIcon`). Don't add an icon library. Avoid adding more `@ant-design/icons`. |

## 4. Do / Don't

| Do | Don't |
|---|---|
| Use existing Tailwind class patterns verbatim | Invent new hex colours, gradients or shadows |
| Add one `<h1>` per page, then headings in order | Use `h3` as a page title (the existing pages do; don't copy that) |
| Add `focus-visible` rings and ARIA on new interactive elements | Copy the current dropdown/modal accessibility gaps |
| Use readable text opacity (≥ `white/50` for meaningful text) | Use `white/20–30` for anything a user must read |
| Gate decorative motion behind `motion-safe:` / `prefers-reduced-motion` | Add new Rive/Lottie/canvas animations to content pages |
| Keep cards free of empty fields | Render placeholder dashes for missing API data |
| Use page scroll on detail/info pages | Reuse the xl linked-scroll panels outside listing pages |
| Show absolute times with a timezone label | Show only relative countdowns |
| Keep new pages lightweight | Add UI libraries (antd components, MUI, shadcn, etc.) without approval |

## 5. If you introduce shared components or tokens

- **Location (proposed):** `src/components/shared/` (StatusBadge, PlatformLogo, EventCard, Calendar, DetailsModal, Dropdown, SectionShell, Breadcrumbs) and `src/lib/platforms.ts` (`PLATFORM_META`), `src/lib/status.ts` (`STATUS_STYLES`).
- Migrate **all** existing copies in the same change, or none. Partial extraction increases drift.
- **Resolve the platform colour conflicts (Audit D-1)** explicitly, and record the chosen value in DESIGN_SYSTEM §2.5.
- Tokens go in `tailwind.config.js` `theme.extend` only, as an approved change. Update DESIGN_SYSTEM §8 from "Proposed" to "Existing".
- Update COMPONENT_CATALOG (paths, exports) and this guide.

## 6. Pre-merge visual checklist

- [ ] Page uses the section shell, glow layer and `font-rubik`.
- [ ] Only existing colour, radius and shadow values are used.
- [ ] One `h1`; headings are in order.
- [ ] Tested at 360px, 768px, 1280px and 1536px+ (and 2200px for listing pages).
- [ ] No horizontal overflow; long names truncate or clamp.
- [ ] Keyboard: every control is reachable, has a visible focus ring, and Escape closes overlays.
- [ ] Contrast: meaningful text is ≥4.5:1.
- [ ] Reduced motion: no continuous animation when `prefers-reduced-motion: reduce` is set.
- [ ] Loading, empty and error states are designed using the existing patterns.
- [ ] Design docs are updated if new shared components or tokens were introduced.
