import type { EventType } from "./events";

/**
 * Reviewed platform descriptions (CONTENT-003) for the platforms that may get a
 * dedicated landing page (SEO-013).
 *
 * A platform is listed here only when it has a distinct search intent and a
 * description we can stand behind. Every statement is limited to:
 *   - what the platform is, checked against the platform's own site, and
 *   - the kinds of events ContestHunt's own listings show for it.
 * No rankings, popularity claims, schedules we cannot keep current, or
 * partnerships. ContestHunt is not affiliated with any of these platforms.
 *
 * Whether a page is INDEXABLE is decided at build time from live data
 * (see `buildSiteData`): at least PLATFORM_MIN_CURRENT_EVENTS current events.
 */
export type PlatformProfile = {
  slug: string;
  type: EventType;
  /** Display name. */
  name: string;
  /** API `platform_name` values (compared lowercase, alphanumerics only). */
  apiNames: string[];
  logo: string;
  /** Official site, shown as an outbound link. */
  site: string;
  siteLabel: string;
  /** One-paragraph introduction. Must be unique per platform. */
  intro: string;
  /** What ContestHunt shows for this platform. */
  listing: string;
  /** Short page meta description (unique). */
  metaDescription: string;
};

export const PLATFORM_PROFILES: PlatformProfile[] = [
  {
    slug: "codeforces",
    type: "contests",
    name: "Codeforces",
    apiNames: ["codeforces"],
    logo: "/icons/codeforces.png",
    site: "https://codeforces.com",
    siteLabel: "codeforces.com",
    intro:
      "Codeforces is a competitive programming platform that runs timed contest rounds. Rounds are commonly organised by division, and the platform also runs Educational Rounds and special events.",
    listing:
      "Here you'll find upcoming and live Codeforces rounds with their start time and length, including Div. 1 and Div. 2 rounds, Educational Rounds and events such as Kotlin Heroes when they are scheduled.",
    metaDescription:
      "Upcoming and live Codeforces rounds in one list, with start times in IST, contest length and links to each round on Codeforces.",
  },
  {
    slug: "leetcode",
    type: "contests",
    name: "LeetCode",
    apiNames: ["leetcode"],
    logo: "/icons/leetcode.png",
    site: "https://leetcode.com/contest/",
    siteLabel: "leetcode.com/contest",
    intro:
      "LeetCode runs regular timed coding contests. Its two recurring formats are the Weekly Contest and the Biweekly Contest, each a short round of algorithm problems.",
    listing:
      "This page shows the next LeetCode Weekly and Biweekly contests as they are announced, with start times and a link to register on LeetCode.",
    metaDescription:
      "The next LeetCode Weekly and Biweekly contests with start times, duration and a direct link to each contest page on LeetCode.",
  },
  {
    slug: "codechef",
    type: "contests",
    name: "CodeChef",
    apiNames: ["codechef"],
    logo: "/icons/codechef.png",
    site: "https://www.codechef.com/contests",
    siteLabel: "codechef.com/contests",
    intro:
      "CodeChef is a competitive programming platform that hosts rated contests. Its regular Starters contests are short rated rounds, and it also hosts other rated challenges through the year.",
    listing:
      "When CodeChef contests appear in ContestHunt's data, they are listed here with start time, duration and a link to the contest on CodeChef.",
    metaDescription:
      "Upcoming and live CodeChef contests, including Starters rounds, with start times in IST, duration and links to CodeChef.",
  },
  {
    slug: "atcoder",
    type: "contests",
    name: "AtCoder",
    apiNames: ["atcoder"],
    logo: "/icons/atcoder.png",
    site: "https://atcoder.jp",
    siteLabel: "atcoder.jp",
    intro:
      "AtCoder is a programming contest site for people from beginners to experts, and it offers an English interface. Its contest series include the AtCoder Beginner Contest (ABC), Regular Contest (ARC), Grand Contest (AGC) and the long-format Heuristic Contest (AHC).",
    listing:
      "Upcoming and live AtCoder contests are listed here with start time and length, so you can see the next ABC, ARC, AGC or AHC at a glance.",
    metaDescription:
      "Upcoming AtCoder contests (ABC, ARC, AGC and AHC) with start times in IST, duration and links to each contest on AtCoder.",
  },
  {
    slug: "yukicoder",
    type: "contests",
    name: "Yukicoder",
    apiNames: ["yukicoder"],
    logo: "/icons/yukicoder.png",
    site: "https://yukicoder.me/contests",
    siteLabel: "yukicoder.me",
    intro:
      "Yukicoder is a Japanese website for practising competitive programming and algorithms. It connects people who want to solve problems with people who want to write them, and it runs its own contests alongside its problem archive. The site itself is in Japanese.",
    listing:
      "Upcoming and live Yukicoder contests are listed here with start time and length, including its regular yukicoder contests and special events such as the Advent Calendar Contest when they are scheduled.",
    metaDescription:
      "Upcoming and live Yukicoder contests with start times in IST, duration and links to each contest page on yukicoder.me.",
  },
  {
    slug: "nowcoder",
    type: "contests",
    name: "NowCoder",
    apiNames: ["nowcoder"],
    logo: "/icons/nowcoder.png",
    site: "https://ac.nowcoder.com/acm/contest/vip-index",
    siteLabel: "ac.nowcoder.com",
    intro:
      "NowCoder (牛客) is a Chinese platform whose contest site, 牛客竞赛, is a programming and algorithm training platform. It hosts contests and training camps and covers formats such as ACM school contests, ICPC, CCPC, CSP and NOI preparation. The site and most contest names are in Chinese.",
    listing:
      "NowCoder contests are listed here with start time and length, including series such as the Weekly Round (牛客周赛), Beginner Contest (小白月赛) and Practice Contest (练习赛), plus training camps and university contests when they are scheduled.",
    metaDescription:
      "Upcoming and live NowCoder (牛客) programming contests, including weekly rounds and practice contests, with start times in IST and links to ac.nowcoder.com.",
  },
  {
    slug: "devfolio",
    type: "hackathons",
    name: "Devfolio",
    apiNames: ["devfolio"],
    logo: "/icons/devfolio.png",
    site: "https://devfolio.co",
    siteLabel: "devfolio.co",
    intro:
      "Devfolio is a hackathon platform where you can take part in hackathons or host one. Many hackathons listed from Devfolio are student events run by colleges and tech communities in India.",
    listing:
      "Each listing shows dates and, when the organiser provides them, whether the hackathon is online or in person and where it takes place. Applications and team registration happen on Devfolio.",
    metaDescription:
      "Upcoming and ongoing Devfolio hackathons with dates, online or in-person mode, venue where listed, and links to apply on Devfolio.",
  },
  {
    slug: "unstop",
    type: "hackathons",
    name: "Unstop",
    apiNames: ["unstop"],
    logo: "/icons/unstop.png",
    site: "https://unstop.com/hackathons",
    siteLabel: "unstop.com",
    intro:
      "Unstop (formerly Dare2Compete) is a platform for competitions, quizzes, hackathons, scholarships and internships aimed at students. Hackathons on Unstop are run by colleges, companies and student organisations.",
    listing:
      "ContestHunt lists Unstop hackathons with their dates and mode where available. Eligibility, team size and prizes are on each event's Unstop page.",
    metaDescription:
      "Upcoming and ongoing hackathons from Unstop with dates and participation mode, plus links to register on Unstop.",
  },
  {
    slug: "devpost",
    type: "hackathons",
    name: "Devpost",
    apiNames: ["devpost"],
    logo: "/icons/devpost.png",
    site: "https://devpost.com/hackathons",
    siteLabel: "devpost.com",
    intro:
      "Devpost is a hackathon platform where you can take part in online and in-person hackathons to build products, practise skills and win prizes. Participants submit their projects through Devpost.",
    listing:
      "Devpost hackathons are listed here with their dates and mode where available. Rules, judging criteria and prizes are on each hackathon's Devpost page.",
    metaDescription:
      "Upcoming and ongoing Devpost hackathons, many of them online, with dates and links to each hackathon page on Devpost.",
  },
];

export function normaliseKey(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function findProfileForPlatform(type: EventType, platformName: string): PlatformProfile | undefined {
  const key = normaliseKey(platformName);
  return PLATFORM_PROFILES.find((p) => p.type === type && p.apiNames.includes(key));
}

export function findProfile(type: EventType, slug: string): PlatformProfile | undefined {
  return PLATFORM_PROFILES.find((p) => p.type === type && p.slug === slug);
}
