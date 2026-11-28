import { Link } from "react-router-dom";
import { ArrowRightIcon, PlayIcon } from "./icons";
import { BTN_SOLID, BTN_TINT, CONTACT_EMAIL, CONTAINER_CLASS, PLAY_STORE_URL } from "./ui";

// The conclusion of the page: app first, website close behind, and a quiet
// contact line (replaces the full contact section on the homepage).
export default function ClosingCta() {
  return (
    <section
      aria-labelledby="home-cta-heading"
      className="relative overflow-hidden border-t border-white/[0.06] bg-[#020202] px-5 py-24 font-rubik sm:px-8 md:py-32 lg:px-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(44,17,74,0.45))]"
      />
      <div className={`${CONTAINER_CLASS} relative text-center`} data-reveal>
        <img
          src="/white contest-hunt.png"
          alt=""
          width={40}
          height={40}
          loading="lazy"
          className="mx-auto h-10 w-10 object-contain opacity-90"
        />
        <h2
          id="home-cta-heading"
          className="mx-auto mt-6 max-w-3xl text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-white sm:text-5xl lg:text-6xl"
        >
          Find your next contest.{" "}
          <span className="text-purple-500">Then go win it.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-md text-[0.9375rem] leading-7 text-white/55">
          Keep ContestHunt on your phone, or start browsing right here.
        </p>

        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${BTN_SOLID} gap-2 px-7`}
          >
            <PlayIcon />
            Get it on Google Play
          </a>
          <Link
            to="/contests"
            onClick={() => window.scrollTo(0, 0)}
            className={`${BTN_TINT} gap-2`}
          >
            Browse coding contests
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
        <p className="mt-4 text-sm text-white/40">
          iOS coming soon.{" "}
          <Link
            to="/hackathons"
            onClick={() => window.scrollTo(0, 0)}
            className="rounded text-white/60 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white hover:decoration-purple-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
          >
            Browse hackathons
          </Link>
        </p>

        <p className="mx-auto mt-16 max-w-md text-xs leading-6 text-white/40">
          Found a bug or want a platform added? Write to{" "}
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="whitespace-nowrap rounded text-purple-400 transition-colors hover:text-purple-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
          >
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>
    </section>
  );
}
