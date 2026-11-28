/**
 * Title, description and indexation for the static routes (single source of
 * truth; previously the `seoPages` map inside SEO.tsx). Dynamic platform and
 * event pages build their metadata from data (see PlatformPage / EventPage).
 */
export type StaticPageMeta = {
  title: string;
  description: string;
  /** SEO-012: excluded from indexing and from the sitemap. */
  noindex?: boolean;
};

export const STATIC_PAGES: Record<string, StaticPageMeta> = {
  "/": {
    title: "ContestHunt | Discover Coding Contests & Hackathons",
    description:
      "ContestHunt helps you discover upcoming and running coding contests and hackathons from popular platforms, with schedules and links in one place.",
  },
  "/contests": {
    title: "Upcoming & Running Coding Contests | ContestHunt",
    description:
      "Find upcoming and running coding contests from platforms like LeetCode, Codeforces, CodeChef and AtCoder, with start times, durations and contest links.",
  },
  "/hackathons": {
    title: "Upcoming & Ongoing Hackathons in India | ContestHunt",
    description:
      "Find upcoming and ongoing hackathons, including opportunities in India. Browse online and in-person events with dates, locations and event links.",
  },
  "/bug-bounties": {
    title: "Bug Bounty Programs | ContestHunt",
    description:
      "Bug bounty programs and opportunities on ContestHunt. Listings are limited right now and will be added as they become available.",
    // SEO-012 (2026-11-28): no bug-bounty data source exists; the page is an
    // empty state, so it is kept for navigation but not indexed.
    noindex: true,
  },
  "/about": {
    title: "About ContestHunt | Who Makes It and How to Reach Us",
    description:
      "ContestHunt is made in India by Miraidyo. Learn what it does, where event listings come from, and how to contact the team.",
  },
  "/privacy": {
    title: "Privacy | ContestHunt",
    description:
      "How the ContestHunt website handles data: no accounts or sign-up, the services it loads, and how to contact us about privacy.",
  },
};
