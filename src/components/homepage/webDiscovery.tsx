import { Link } from "react-router-dom";
import { ArrowRightIcon } from "./icons";
import { CONTAINER_CLASS, DISPLAY_H2_CLASS, EYEBROW_CLASS } from "./ui";

// Doorways to the dedicated listing pages. The homepage no longer renders
// event feeds; /contests and /hackathons own listing, filtering and calendars.
const PRIMARY = [
  {
    to: "/contests",
    title: "Coding contests",
    body: "Upcoming and live contests with start times, durations, platform filters and a calendar view.",
    cta: "Explore upcoming coding contests",
  },
  {
    to: "/hackathons",
    title: "Hackathons",
    body: "Upcoming and ongoing hackathons with dates and, where the platform provides them, mode and location.",
    cta: "Find upcoming hackathons",
  },
];

const LINK_FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-purple-400";

export default function WebDiscovery() {
  return (
    <section
      aria-labelledby="home-web-heading"
      className="relative border-t border-white/[0.06] bg-[#020202] px-5 py-20 font-rubik sm:px-8 md:py-28 lg:px-10"
    >
      <div className={`${CONTAINER_CLASS} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
        <div className="lg:col-span-4" data-reveal>
          <p className={EYEBROW_CLASS}>On the web</p>
          <h2 id="home-web-heading" className={`${DISPLAY_H2_CLASS} mt-4`}>
            Prefer browsing on a bigger screen?
          </h2>
          <p className="mt-5 max-w-sm text-[0.9375rem] leading-7 text-white/55">
            The website has full listings with search and filters. Pick where
            you want to start.
          </p>
        </div>

        <div className="lg:col-span-8">
          <ul className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {PRIMARY.map((item) => (
              <li key={item.to} data-reveal>
                <Link
                  to={item.to}
                  onClick={() => window.scrollTo(0, 0)}
                  className={`group grid gap-2 rounded-lg py-7 md:grid-cols-[11rem_1fr_auto] md:items-center md:gap-8 md:py-9 ${LINK_FOCUS}`}
                >
                  <h3 className="text-xl font-semibold tracking-tight text-white md:text-2xl">
                    {item.title}
                  </h3>
                  <p className="max-w-md text-sm leading-6 text-white/55">{item.body}</p>
                  <span className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-purple-400 transition-colors duration-200 group-hover:text-purple-300 md:mt-0">
                    <span className="md:sr-only">{item.cta}</span>
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 items-center justify-center rounded-full ring-1 ring-inset ring-purple-400/30 transition-all duration-300 group-hover:translate-x-1 group-hover:bg-purple-500/10 motion-reduce:group-hover:translate-x-0"
                    >
                      <ArrowRightIcon />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-sm text-white/45">
            Also on the site: a small{" "}
            <Link
              to="/bug-bounties"
              onClick={() => window.scrollTo(0, 0)}
              className={`rounded text-white/70 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-purple-400 ${LINK_FOCUS}`}
            >
              bug bounty programs
            </Link>{" "}
            section, with more listings added as they become available.
          </p>
        </div>
      </div>
    </section>
  );
}
