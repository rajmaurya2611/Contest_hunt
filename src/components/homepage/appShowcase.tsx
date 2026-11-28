"use client";

import { useEffect, useRef } from "react";
import PhoneFrame from "./phoneFrame";
import { PlayIcon } from "./icons";
import {
  BTN_SOLID,
  CONTAINER_CLASS,
  DISPLAY_H2_CLASS,
  EYEBROW_CLASS,
  PLAY_STORE_URL,
} from "./ui";

// Real app screenshots (public/app-screens). Order is the desktop order;
// on narrow screens Explore is shown first.
const SCREENS = [
  {
    key: "hackathons",
    src: "/app-screens/hackathons.webp",
    alt: "ContestHunt app hackathons tab listing upcoming Devfolio hackathons with banners, start times and reminder buttons",
    title: "Hackathons",
    caption: "Upcoming and live hackathons, with the event banner and start date.",
    side: "left" as const,
  },
  {
    key: "explore",
    src: "/app-screens/explore.webp",
    alt: "ContestHunt app Explore screen showing upcoming coding contests from NowCoder, Yukicoder and Toph with reminder buttons",
    title: "Explore",
    caption: "Contests and hackathons together, with upcoming and live one tap apart.",
    side: "center" as const,
  },
  {
    key: "platform",
    src: "/app-screens/platform-leetcode.webp",
    alt: "ContestHunt app LeetCode platform screen showing upcoming and live counts, the next contest and a list of upcoming contests",
    title: "Platforms",
    caption: "Open a platform to see its upcoming and live events and what starts next.",
    side: "right" as const,
  },
];

export default function AppShowcase() {
  const stageRef = useRef<HTMLDivElement | null>(null);

  // Gentle scroll-linked drift for the two side devices (md+ only, and off
  // for reduced motion). Writes one CSS variable; no re-renders.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 768px)");
    let frame = 0;

    const update = () => {
      frame = 0;
      if (reduce.matches || !wide.matches) {
        stage.style.setProperty("--drift", "0");
        return;
      }
      const r = stage.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // -1 when the stage enters from below, +1 when it leaves at the top.
      const progress = (vh - r.top) / (vh + r.height);
      const drift = Math.max(-1, Math.min(1, progress * 2 - 1));
      stage.style.setProperty("--drift", drift.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section
      id="app"
      aria-labelledby="home-app-heading"
      className="relative overflow-hidden bg-[#020202] px-5 pb-20 pt-20 font-rubik sm:px-8 md:pb-28 md:pt-28 lg:px-10"
    >
      {/* One soft brand tint behind the devices; the only glow on the page. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(60%_55%_at_50%_70%,rgba(140,69,255,0.16),transparent_70%)]"
      />

      <div className={`${CONTAINER_CLASS} relative`}>
        <div className="mx-auto max-w-2xl text-center" data-reveal>
          <p className={EYEBROW_CLASS}>ContestHunt for Android</p>
          <h2 id="home-app-heading" className={`${DISPLAY_H2_CLASS} mt-4`}>
            Your next challenge,{" "}
            <span className="text-purple-500">wherever you are.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-[0.9375rem] leading-7 text-white/60 md:text-base">
            The app puts the same contests and hackathons on your phone. Switch
            between upcoming and live, set a reminder, and open the event when
            it is time.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={`${BTN_SOLID} gap-2 px-7`}
            >
              <PlayIcon />
              Get it on Google Play
            </a>
            <span className="inline-flex h-11 items-center rounded-full px-4 text-sm text-white/40 ring-1 ring-inset ring-white/[0.08]">
              iOS coming soon
            </span>
          </div>
        </div>

        {/* Device stage.
            < md: native horizontal swipe with snap, one device in focus.
            md+: a composed trio, centre device forward. */}
        <div
          ref={stageRef}
          className="app-stage relative mt-14 md:mt-20"
        >
          <ul
            aria-label="ContestHunt app screens"
            className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto app-strip pb-2 sm:-mx-8 md:mx-0 md:items-start md:justify-center md:gap-0 md:overflow-visible md:px-0"
          >
            {SCREENS.map((s) => {
              const isCenter = s.side === "center";
              const sideClass = isCenter
                ? "order-first md:order-none md:z-10 md:w-[280px] lg:w-[300px]"
                : `md:z-0 md:mt-14 md:w-[232px] lg:w-[248px] app-side ${
                    s.side === "left" ? "md:-mr-6 lg:-mr-4" : "md:-ml-6 lg:-ml-4"
                  }`;
              return (
                <li
                  key={s.key}
                  className={`w-[68vw] max-w-[272px] shrink-0 snap-center md:max-w-none ${sideClass}`}
                >
                  <figure>
                    <PhoneFrame src={s.src} alt={s.alt} eager={isCenter} />
                    <figcaption className="mx-auto mt-5 max-w-[15rem] text-center">
                      <span className="block text-sm font-medium text-white">
                        {s.title}
                      </span>
                      <span className="mt-1 block text-[0.8125rem] leading-5 text-white/50">
                        {s.caption}
                      </span>
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-center text-xs text-white/35 md:hidden" aria-hidden="true">
            Swipe to see more screens
          </p>
        </div>
      </div>
    </section>
  );
}
