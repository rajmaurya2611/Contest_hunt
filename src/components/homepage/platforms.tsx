"use client";

import { CONTAINER_CLASS, EYEBROW_CLASS } from "./ui";

// `url` is kept as platform metadata; logos are deliberately not outbound
// links on the homepage (no implied endorsement, fewer exits).
type PlatformItem = {
  name: string;
  icon: string;
  url: string;
};

const platforms: PlatformItem[] = [
  { name: "Devfolio", icon: "/icons/devfolio.png", url: "https://devfolio.co" },
  { name: "Devpost", icon: "/icons/devpost.png", url: "https://devpost.com" },
  { name: "Unstop", icon: "/icons/unstop.png", url: "https://unstop.com" },
  {
    name: "HackerEarth",
    icon: "/icons/hackerearth.png",
    url: "https://www.hackerearth.com",
  },
  {
    name: "Codeforces",
    icon: "/icons/codeforces.png",
    url: "https://codeforces.com",
  },
  {
    name: "Yukicoder",
    icon: "/icons/yukicoder.png",
    url: "https://yukicoder.me",
  },
  {
    name: "LeetCode",
    icon: "/icons/leetcode.png",
    url: "https://leetcode.com",
  },
  {
    name: "CodeChef",
    icon: "/icons/codechef.png",
    url: "https://www.codechef.com",
  },
  {
    name: "AtCoder",
    icon: "/icons/atcoder.png",
    url: "https://atcoder.jp",
  },
  {
    name: "HackerRank",
    icon: "/icons/hackerrank.png",
    url: "https://www.hackerrank.com",
  },
  {
    name:"Coding Ninjas",
    icon:"/icons/code360.png",
    url:"https://www.codingninjas.com"
  },
  {
    name: "CS Academy",
    icon: "/icons/csacademy.png",
    url: "https://csacademy.com",
  },
  {
    name:"GeeksforGeeks",
    icon:"/icons/geeksforgeeks.png",
    url:"https://practice.geeksforgeeks.org"
  },
  {
    name: "Now Coder",
    icon: "/icons/nowcoder.png",
    url: "https://www.nowcoder.com"
  },
  {
    name: "Toph",
    icon: "/icons/toph.png",
    url: "https://toph.co"
  },
  {
    name:"Replit",
    icon:"/icons/replit.png",
    url:"https://replit.com"
  },
  {
    name:"TopCoder",
    icon:"/icons/topcoder.png",
    url:"https://www.topcoder.com"
  }
];

// Static, restrained logo grid. Replaces the continuous marquee: the breadth
// is visible at a glance and nothing moves.
export default function PlatformCoveredMarquee() {
  return (
    <section
      aria-labelledby="home-platforms-heading"
      className="relative border-t border-white/[0.06] bg-[#020202] px-5 py-20 font-rubik sm:px-8 md:py-24 lg:px-10"
    >
      <div className={CONTAINER_CLASS}>
        <div className="mx-auto max-w-2xl text-center" data-reveal>
          <p className={EYEBROW_CLASS}>Platforms</p>
          <h2
            id="home-platforms-heading"
            className="mt-4 text-balance text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl"
          >
            Events from the platforms you already use
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-white/50">
            ContestHunt lists coding contests and hackathons published on these
            platforms and links back to each original event page.
          </p>
        </div>

        <ul
          className="mx-auto mt-12 grid max-w-5xl grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-4 md:grid-cols-6 lg:mt-14"
          data-reveal
        >
          {platforms.map((item) => (
            <li key={item.name} className="flex flex-col items-center gap-3 text-center">
              <span className="flex h-11 w-11 items-center justify-center">
                <img
                  src={item.icon}
                  alt=""
                  width={44}
                  height={44}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full object-contain opacity-75 grayscale-[35%] transition duration-300 hover:opacity-100 hover:grayscale-0"
                />
              </span>
              <span className="text-xs text-white/50 sm:text-[0.8125rem]">{item.name}</span>
            </li>
          ))}
        </ul>

        <p className="mt-12 text-center text-xs text-white/35">
          ContestHunt is independent and is not affiliated with or endorsed by
          these platforms.
        </p>
      </div>
    </section>
  );
}
