import { Link } from "react-router-dom";
import { CONTAINER_CLASS, H2_CLASS, SECTION_CLASS } from "./ui";

const DISCOVER_ITEMS = [
  {
    title: "Coding contests",
    body: "Upcoming and running programming contests from platforms such as Codeforces, LeetCode, CodeChef and AtCoder, with start time, duration and a link to the contest page.",
    to: "/contests",
    cta: "Explore upcoming coding contests",
  },
  {
    title: "Hackathons",
    body: "Upcoming and running hackathons from platforms such as Devfolio, Devpost, Unstop and HackerEarth, with dates and, where the platform provides them, mode, location and prize details.",
    to: "/hackathons",
    cta: "Find upcoming hackathons",
  },
  {
    title: "Bug bounty programs",
    body: "A section for bug bounty programs. Listings are limited right now and will be added as they become available.",
    to: "/bug-bounties",
    cta: "See bug bounty programs",
  },
];

const AUDIENCE = [
  "Students and competitive programmers looking for their next coding contest",
  "Hackathon participants and teams looking for events to join",
  "Developers and security researchers interested in bug bounty programs",
];

const BENEFITS = [
  "One place to browse events instead of checking each platform separately",
  "Upcoming and live events shown separately, so you can tell what has not started from what is running now",
  "Search and filter by platform, and add an event to your calendar or share it",
  "Every listing links to the original platform, where you register and take part",
];

const LIST_CLASS = "mt-4 divide-y divide-white/[0.06] border-t border-white/[0.06]";
const LIST_ITEM_CLASS = "py-3 text-sm leading-6 text-white/60";

export default function AboutSection() {
  return (
    <section aria-labelledby="home-about-heading" className={SECTION_CLASS}>
      <div className={CONTAINER_CLASS}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Introduction */}
          <div className="lg:col-span-5">
            <h2 id="home-about-heading" className={H2_CLASS}>
              What is <span className="text-purple-500">ContestHunt</span>?
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-white/55 md:text-base">
              ContestHunt helps you discover coding contests and hackathons
              without visiting every platform one by one. Browse events from
              many platforms in a single list and open the original page when
              you are ready to take part.
            </p>
          </div>

          {/* What you can discover */}
          <div className="divide-y divide-white/[0.06] border-y border-white/[0.06] lg:col-span-7">
            {DISCOVER_ITEMS.map((item) => (
              <div
                key={item.title}
                className="grid gap-2 py-6 md:grid-cols-[10rem_1fr] md:gap-8"
              >
                <h3 className="text-base font-semibold text-white">
                  {item.title}
                </h3>
                <div>
                  <p className="text-sm leading-6 text-white/55">{item.body}</p>
                  <Link
                    to={item.to}
                    onClick={() => window.scrollTo(0, 0)}
                    className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-medium text-purple-400 transition-colors duration-200 hover:text-purple-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
                  >
                    {item.cta}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Supporting information: two plain columns, no boxes */}
        <div className="mt-14 grid gap-10 md:mt-16 md:grid-cols-2 md:gap-12 lg:gap-16">
          <div>
            <h3 className="text-base font-semibold text-white">
              Who it is for
            </h3>
            <ul className={LIST_CLASS}>
              {AUDIENCE.map((item) => (
                <li key={item} className={LIST_ITEM_CLASS}>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-base font-semibold text-white">
              Why use ContestHunt
            </h3>
            <ul className={LIST_CLASS}>
              {BENEFITS.map((item) => (
                <li key={item} className={LIST_ITEM_CLASS}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
