"use client";

import { Link } from "react-router-dom";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { BTN_TINT, CONTAINER_CLASS, H2_CLASS, SECTION_CLASS } from "./ui";

const EMPTY_STATE_LOTTIE = "/animations/coding.lottie";

export default function BugBountySection() {
  return (
    <section
      id="bug-bounties"
      aria-labelledby="home-bug-bounties-heading"
      className={`${SECTION_CLASS} text-center`}
    >
      <div className={`${CONTAINER_CLASS} flex flex-col items-center`}>
        <h2 id="home-bug-bounties-heading" className={`${H2_CLASS} mb-6 md:mb-8`}>
          Bug <span className="text-purple-500">Bounties</span>
        </h2>

        <div className="h-[140px] w-[140px] sm:h-[180px] sm:w-[180px] md:h-[220px] md:w-[220px]">
          <DotLottieReact src={EMPTY_STATE_LOTTIE} loop autoplay />
        </div>

        <p className="mt-4 max-w-sm text-sm leading-7 text-white/55 md:text-base">
          No bug bounties available right now. Updates will be added soon.
        </p>

        <Link
          to="/bug-bounties"
          onClick={() => window.scrollTo(0, 0)}
          className={`${BTN_TINT} mt-6`}
        >
          View bug bounty programs
        </Link>
      </div>
    </section>
  );
}