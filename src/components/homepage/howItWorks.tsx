import { CONTAINER_CLASS, DISPLAY_H2_CLASS, EYEBROW_CLASS } from "./ui";

// Each step is paired with a cropped detail of a real app screen. Crops keep
// the screenshot's ratio (object-cover inside a fixed 4:5 window) and are
// positioned so the relevant UI stays visible.
const STEPS = [
  {
    n: "01",
    title: "Discover",
    body: "Coding contests and hackathons from many platforms, listed together.",
    src: "/app-screens/contests-platforms.webp",
    alt: "ContestHunt app Contests tab with a grid of platforms including LeetCode, CodeChef, HackerRank, Codeforces and AtCoder",
    position: "50% 8%",
  },
  {
    n: "02",
    title: "Keep track",
    body: "See what is upcoming and what is live. Add an event to your calendar on the web, or set a reminder in the app.",
    src: "/app-screens/contest-reminder.webp",
    alt: "ContestHunt app contest list with a confirmation that a reminder was saved",
    position: "50% 92%",
  },
  {
    n: "03",
    title: "Take part",
    body: "Open the original event page to register and compete. Registration always happens on the organiser's platform.",
    src: "/app-screens/hackathon-detail.webp",
    alt: "ContestHunt app hackathon detail screen with time remaining, start and end dates, and an Open Site button",
    position: "50% 46%",
  },
];

export default function HowItWorks() {
  return (
    <section
      aria-labelledby="home-how-heading"
      className="relative bg-[#020202] px-5 py-20 font-rubik sm:px-8 md:py-28 lg:px-10"
    >
      <div className={CONTAINER_CLASS}>
        <div className="max-w-2xl" data-reveal>
          <p className={EYEBROW_CLASS}>How it works</p>
          <h2 id="home-how-heading" className={`${DISPLAY_H2_CLASS} mt-4`}>
            From finding an event to taking part.
          </h2>
        </div>

        <ol className="mt-12 grid gap-12 md:mt-16 md:grid-cols-3 md:gap-8 lg:gap-12">
          {STEPS.map((step, i) => (
            <li
              key={step.n}
              data-reveal
              style={{ transitionDelay: `${i * 90}ms` }}
              className="group"
            >
              <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-[#0b0910] ring-1 ring-white/[0.07]">
                <img
                  src={step.src}
                  alt={step.alt}
                  width={720}
                  height={1606}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  style={{ objectPosition: step.position }}
                />
                {/* Fade the crop edge into the surface so it reads as a detail. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#020202]/80 to-transparent"
                />
              </div>

              <div className="mt-6 flex items-baseline gap-4 border-t border-white/[0.08] pt-5">
                <span className="font-mono text-xs tabular-nums text-purple-400">
                  {step.n}
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                  <p className="mt-2 max-w-[22rem] text-sm leading-6 text-white/55">
                    {step.body}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
