// Shared class recipes. Originally for the homepage sections; since
// 2026-11-28 also used by the About, Privacy, platform and event pages and the
// listing-page guides, so every page reads as one design system.
// (Kept at this path to avoid churn; see docs/design-system/DESIGN_SYSTEM.md §9-10.)

// Section shell: hairline top rule, one vertical rhythm, one horizontal gutter
// (the header and footer use the same gutter, so everything aligns).
export const SECTION_CLASS =
  "relative border-t border-white/[0.06] bg-[#020202] px-5 py-14 font-rubik md:px-8 md:py-20 lg:px-10";

export const CONTAINER_CLASS = "mx-auto w-full min-w-0 max-w-7xl";

// Centered heading block used by the data-driven sections.
export const SECTION_HEADER_CLASS = "mb-10 text-center md:mb-14";

export const H2_CLASS =
  "text-balance text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl";

export const LEAD_CLASS =
  "mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/50 md:text-base";

export const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400";

const BUTTON_BASE = `inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full px-6 text-sm font-medium transition-colors duration-200 ${FOCUS}`;

// Primary: one solid purple action per group.
export const BTN_SOLID = `${BUTTON_BASE} bg-[#8C45FF] text-white hover:bg-[#9d62ff] active:bg-[#7a36e6]`;

// Secondary: tinted outline, for repeated "see all" style actions.
export const BTN_TINT = `${BUTTON_BASE} border border-purple-400/30 bg-purple-500/10 text-purple-200 hover:border-purple-400/50 hover:bg-purple-500/20 hover:text-white`;

// Quiet text-level action (store badges and similar).
export const LINK_QUIET = `inline-flex min-h-11 items-center gap-1.5 rounded-full text-sm text-white/65 transition-colors duration-200 hover:text-white ${FOCUS}`;

// Verified Google Play listing (moved here from landingComponent.tsx so every
// homepage CTA uses the same URL).
export const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.miraidyo.contesthunt&pcampaignid=web_share";

// Verified contact address (homepage closing CTA, About page, Google Play
// listing support e-mail).
export const CONTACT_EMAIL = "mail.miraidyo@gmail.com";

// Small eyebrow label above section headings.
export const EYEBROW_CLASS =
  "text-xs font-medium uppercase tracking-[0.18em] text-purple-400/90";

// Section-level heading for the product-story homepage (larger than H2_CLASS).
export const DISPLAY_H2_CLASS =
  "text-balance text-[1.875rem] font-semibold leading-[1.1] tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl";

// ─── Content pages (About, Privacy, platform and event pages) ───────────────

// Page shell below the fixed 64px header.
export const PAGE_SHELL_CLASS =
  "relative bg-[#020202] px-5 pb-20 pt-24 font-rubik sm:px-8 md:pb-28 md:pt-28 lg:px-10";

// Page H1 for content pages (smaller than the hero, same tracking).
export const PAGE_H1_CLASS =
  "text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:text-[2.5rem] lg:text-5xl";

// Section heading inside content pages.
export const CONTENT_H2_CLASS = "text-lg font-semibold tracking-tight text-white sm:text-xl";

// Body copy for content pages; comfortable measure is set by the container.
export const BODY_TEXT_CLASS = "text-[0.9375rem] leading-7 text-white/60";

// Inline text link (purple, underlined on hover).
export const TEXT_LINK_CLASS = `rounded text-purple-400 underline decoration-purple-400/30 underline-offset-4 transition-colors duration-200 hover:text-purple-300 hover:decoration-purple-300 ${FOCUS}`;
