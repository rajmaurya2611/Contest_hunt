// "use client";

// import { useRef, useEffect } from "react";
// import {
//   useRive,
//   useViewModel,
//   useViewModelInstance,
//   useViewModelInstanceNumber,
//   Layout, Fit, Alignment,
// } from "@rive-app/react-canvas";
// import Squares from "./Squares";
// import Typewriter from "typewriter-effect";

// const SM = "State Machine 1";
// const VM = "View Model 1";

// export default function LandingComponent() {
//   const rootRef = useRef<HTMLDivElement | null>(null);
//   const riveWrapperRef = useRef<HTMLDivElement | null>(null);

//   const { rive, RiveComponent } = useRive({
//     src: "/redigen_1.riv",
//     stateMachines: SM,
//     autoplay: true,
//     autoBind: true,
//     layout: new Layout({ fit: Fit.Cover, alignment: Alignment.Center }),
//   });

//   const viewModel = useViewModel(rive, { name: VM });
//   const vmi = useViewModelInstance(viewModel, { rive });
//   const { setValue: setMouseX } = useViewModelInstanceNumber("Mouse X", vmi);
//   const { setValue: setMouseY } = useViewModelInstanceNumber("Mouse Y", vmi);

//   useEffect(() => {
//     const el = rootRef.current;
//     if (!el || !setMouseX || !setMouseY) return;

//     const onMove = (e: PointerEvent) => {
//       const r = el.getBoundingClientRect();
//       const nx = ((e.clientX - r.left) / r.width) * 100;
//       const ny = ((e.clientY - r.top) / r.height) * 100;
//       setMouseX(Math.max(0, Math.min(100, nx)));
//       setMouseY(Math.max(0, Math.min(100, ny)));
//     };

//     window.addEventListener("pointermove", onMove, { passive: true });
//     return () => window.removeEventListener("pointermove", onMove);
//   }, [setMouseX, setMouseY]);

//   return (
//     <div ref={rootRef} className="relative w-full h-[100vh] overflow-hidden touch-none">
//       {/* Background grid */}
//       <Squares
//         speed={0.2}
//         squareSize={40}
//         direction="diagonal"
//         borderColor="rgba(255,255,255,0.22)"
//         hoverFillColor="rgba(0,0,0,0.35)"
//         backgroundTop="#020202"
//         backgroundBottom="#2C114A"
//         withVignette={true}
//         className="absolute inset-0 -z-10"
//         style={{ pointerEvents: "none" }}
//       />

//       {/* Rive layer */}
//       <div ref={riveWrapperRef} className="absolute inset-0 z-0">
//         <RiveComponent style={{ width: "100%", height: "100%" }} />
//       </div>

//       {/* LEFT TEXT OVERLAY (centered vertically, left-aligned) */}
//       <div className="absolute inset-y-0 left-0 z-10 w-full md:w-1/2 lg:w-5/12 px-6 md:px-8 flex items-center pointer-events-none">
//         <div className="max-w-3xl">
//           <h1 className="pl-8 text-white font-rubik font-bold tracking-tight leading-[3.05] text-4xl md:text-4xl lg:text-5xl">
//             Never  miss  a  <span className="text-[#8C45FF]"> Coding</span>
//             <br className="hidden sm:block" />
//            <span className="text-[#8C45FF]"> Contest</span> <span className="text-white"> again</span>
//           </h1>

//           <p className="pl-8 mt-4 font-rubik text-white/80 text-sm md:text-base lg:text-xl">
//             Real-time schedules for{" "}
//             <span className="font-bold text-[#8C45FF]">
//               <Typewriter
//                 component="span"
//                 options={{
//                   strings: ["Coding Contests", "Hackathons", "Bug Bounty Programs"],
//                   autoStart: true,
//                   loop: true,
//                   delay: 60,
//                   deleteSpeed: 35,
//                   cursor: "|",
//                   wrapperClassName: "inline text-[#8C45FF]",
//                   cursorClassName: "",
//                 }}
//               />
//             </span>
//             <span className="block mt-1">from all major platforms</span>
//           </p>
          
//         </div>
//       </div>
//     </div>
//   );
// }

//real
// "use client";

// import { useRef, useEffect } from "react";
// import {
//   useRive,
//   useViewModel,
//   useViewModelInstance,
//   useViewModelInstanceNumber,
//   Layout, Fit, Alignment,
// } from "@rive-app/react-canvas";
// import Squares from "./Squares";
// import Typewriter from "typewriter-effect";

// const SM = "State Machine 1";
// const VM = "View Model 1";

// export default function LandingComponent() {
//   const rootRef = useRef<HTMLDivElement | null>(null);
//   const riveWrapperRef = useRef<HTMLDivElement | null>(null);

//   const { rive, RiveComponent } = useRive({
//     src: "/redigen_1.riv",
//     stateMachines: SM,
//     autoplay: true,
//     autoBind: true,
//     layout: new Layout({ fit: Fit.Cover, alignment: Alignment.Center }),
//   });

//   const viewModel = useViewModel(rive, { name: VM });
//   const vmi = useViewModelInstance(viewModel, { rive });
//   const { setValue: setMouseX } = useViewModelInstanceNumber("Mouse X", vmi);
//   const { setValue: setMouseY } = useViewModelInstanceNumber("Mouse Y", vmi);

//   // Eye-tracking stays global (container-relative)
//   useEffect(() => {
//     const el = rootRef.current;
//     if (!el || !setMouseX || !setMouseY) return;

//     const onMove = (e: PointerEvent) => {
//       const r = el.getBoundingClientRect();
//       const nx = ((e.clientX - r.left) / r.width) * 100;
//       const ny = ((e.clientY - r.top) / r.height) * 100;
//       setMouseX(Math.max(0, Math.min(100, nx)));
//       setMouseY(Math.max(0, Math.min(100, ny)));
//     };

//     window.addEventListener("pointermove", onMove, { passive: true });
//     return () => window.removeEventListener("pointermove", onMove);
//   }, [setMouseX, setMouseY]);

//   return (
//     <div ref={rootRef} className="relative w-full h-[100vh] overflow-hidden touch-none">
//       {/* Background grid */}
//       <Squares
//         speed={0.2}
//         squareSize={40}
//         direction="diagonal"
//         borderColor="rgba(255,255,255,0.22)"
//         hoverFillColor="rgba(0,0,0,0.35)"
//         backgroundTop="#020202"
//         backgroundBottom="#2C114A"
//         withVignette={true}
//         className="absolute inset-0 -z-10"
//         style={{ pointerEvents: "none" }}
//       />

//       {/* Rive */}
//       <div ref={riveWrapperRef} className="absolute inset-0 z-0">
//         <RiveComponent style={{ width: "100%", height: "100%" }} />
//       </div>

//       {/* LEFT OVERLAY: pass-through by default (keeps eye tracking responsive) */}
//       <div className="absolute inset-y-0 left-0 z-10 w-full md:w-1/2 lg:w-5/12 px-6 md:px-8 flex items-center pointer-events-none">
//         <div className="max-w-3xl">
//           {/* Non-interactive text (doesn't block pointer moves) */}
//           <h1 className="text-white font-rubik font-bold tracking-tight leading-[1.08] text-4xl md:text-4xl lg:text-5xl select-none">
//             Never miss a <span className="text-[#8C45FF]">Coding</span>
//             <br className="hidden sm:block" />
//             Contest <span className="text-white">again</span>
//           </h1>

//           <p className="mt-5 text-white/80 text-sm md:text-base lg:text-xl select-none">
//             Real-time schedules for{" "}
//             <span className="font-bold text-[#8C45FF]">
//               <Typewriter
//                 component="span"
//                 options={{
//                   strings: ["Coding Contests", "Hackathons", "Bug Bounty Programs"],
//                   autoStart: true,
//                   loop: true,
//                   delay: 60,
//                   deleteSpeed: 35,
//                   cursor: "|",
//                   wrapperClassName: "inline text-[#8C45FF]",
//                   cursorClassName: "",
//                 }}
//               />
//             </span>
//             <span className="block mt-2">from all major platforms</span>
//           </p>

//   {/* Android active button */}
//   <a
//   href="https://play.google.com/store/apps/details?id=com.miraidyo.contesthunt&pcampaignid=web_share"
//   target="_blank"
//   rel="noopener noreferrer"
//   className="pointer-events-auto rounded-full border-2 border-[#8C45FF] bg-gradient-to-r from-[#8C45FF] to-purple-900 hover:shadow-[#8C45FF] text-white font-medium px-5 py-2 mt-8 shadow-md transition inline-block"
// >
//   Download for Android
// </a>


//   {/* iOS disabled button */}
//   <button
//     className="rounded-full border-2 border-gray-400 text-gray-400 font-medium px-5 py-2 ml-4 cursor-not-allowed"
//     disabled
//   >
//     iOS coming soon
//   </button>
//         </div>
//       </div>
//     </div>
//   );
// }



"use client";

import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  useRive,
  useViewModel,
  useViewModelInstance,
  useViewModelInstanceNumber,
  Layout,
  Fit,
  Alignment,
} from "@rive-app/react-canvas";
import Squares from "./Squares";
import { BTN_SOLID, BTN_TINT, LINK_QUIET, PLAY_STORE_URL } from "./ui";
import { ArrowRightIcon, PlayIcon } from "./icons";

const SM = "State Machine 1";
const VM = "View Model 1";

function DesktopRiveLayer() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const riveWrapperRef = useRef<HTMLDivElement | null>(null);

  const { rive, RiveComponent } = useRive({
    src: "/redigen_1.riv",
    stateMachines: SM,
    autoplay: true,
    autoBind: true,
    layout: new Layout({ fit: Fit.Cover, alignment: Alignment.Center }),
  });

  const viewModel = useViewModel(rive, { name: VM });
  const vmi = useViewModelInstance(viewModel, { rive });
  const { setValue: setMouseX } = useViewModelInstanceNumber("Mouse X", vmi);
  const { setValue: setMouseY } = useViewModelInstanceNumber("Mouse Y", vmi);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !setMouseX || !setMouseY) return;

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 100;
      const ny = ((e.clientY - r.top) / r.height) * 100;
      setMouseX(Math.max(0, Math.min(100, nx)));
      setMouseY(Math.max(0, Math.min(100, ny)));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [setMouseX, setMouseY]);

  return (
    <div ref={rootRef} className="absolute inset-0 z-0 hidden lg:block">
      <div ref={riveWrapperRef} className="absolute inset-0">
        <RiveComponent style={{ width: "100%", height: "100%" }} />
      </div>
    </div>
  );
}

export default function LandingComponent() {
  const [showDesktopRive, setShowDesktopRive] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setShowDesktopRive(window.innerWidth >= 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <section
      aria-labelledby="home-hero-heading"
      className="relative w-full overflow-x-hidden lg:h-[100vh] lg:overflow-hidden"
    >
      {/* Background grid (unchanged) */}
      <Squares
        speed={0.2}
        squareSize={40}
        direction="diagonal"
        borderColor="rgba(255,255,255,0.22)"
        hoverFillColor="rgba(0,0,0,0.35)"
        backgroundTop="#020202"
        backgroundBottom="#2C114A"
        withVignette={true}
        className="absolute inset-0 -z-10"
        style={{ pointerEvents: "none" }}
      />

      {/* Character: Rive asset, layout, animation and eye tracking unchanged.
          Desktop only (>= 1024px); never rendered on mobile or tablet. */}
      {showDesktopRive && <DesktopRiveLayer />}

      {/* Text column. Normal flow below lg; overlaid on the left of the Rive
          canvas from lg up. Pointer events pass through so eye tracking
          keeps working over the text. */}
      <div className="pointer-events-none relative z-10 lg:absolute lg:inset-0">
        <div className="mx-auto flex h-full max-w-7xl items-center px-5 pb-12 pt-28 sm:px-8 md:pb-20 md:pt-36 lg:px-10 lg:pb-0 lg:pt-16">
          <div className="w-full max-w-xl lg:w-5/12 lg:max-w-none">
            <h1
              id="home-hero-heading"
              className="text-balance font-rubik text-[2.125rem] font-semibold leading-[1.06] tracking-[-0.025em] text-white sm:text-5xl lg:text-[2.625rem] lg:[text-wrap:wrap] xl:text-[2.875rem]"
            >
              Discover Upcoming{" "}
              <span className="text-purple-500">Coding Contests</span> and{" "}
              <span className="text-purple-500">Hackathons</span>
            </h1>

            <p className="mt-5 max-w-[28rem] text-[0.9375rem] leading-7 text-white/65 md:text-base">
              Contests and hackathons from Codeforces, LeetCode, CodeChef,
              Devfolio, Unstop and more, in one place. See what is upcoming and
              what is live without checking every site.
            </p>

            {/* One primary action (web) and one secondary action (app). */}
            <div className="pointer-events-auto mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                to="/contests"
                onClick={() => window.scrollTo(0, 0)}
                className={BTN_SOLID}
              >
                Explore coding contests
              </Link>

              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${BTN_TINT} gap-2`}
              >
                <PlayIcon />
                Get the Android app
              </a>
            </div>

            <div className="pointer-events-auto mt-2 flex flex-wrap items-center gap-x-5 text-sm">
              <Link
                to="/hackathons"
                onClick={() => window.scrollTo(0, 0)}
                className={LINK_QUIET}
              >
                Or browse hackathons
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
              <span className="text-white/40">iOS coming soon</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
