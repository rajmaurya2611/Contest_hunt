import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";

import Footer from "../components/homepage/footer";
import HeaderComponent from "../components/homepage/header";

// Shown for every URL that is not a real route (SEO-006). The same markup is
// prerendered to dist/404.html, which the host serves with HTTP 404, so the
// output must not depend on the requested URL.
const SECTIONS = [
  { label: "Home", to: "/", hint: "Overview of everything on ContestHunt" },
  { label: "Coding Contests", to: "/contests", hint: "Upcoming and running contests" },
  { label: "Hackathons", to: "/hackathons", hint: "Upcoming and ongoing hackathons" },
  { label: "About", to: "/about", hint: "Who makes ContestHunt and how to reach us" },
];

// Event URLs are /{type}/{platform}/{id}-{slug}. If an event was renamed (new
// slug) or its platform segment changed, the old URL has no file and lands
// here with HTTP 404. The id still identifies the event, so look it up in the
// static per-event JSON and forward the visitor. Crawlers keep the 404 for the
// old URL; the canonical URL is the one listed in the sitemap.
const EVENT_URL = /^\/(contests|hackathons)\/[^/]+\/([1-9][0-9]{0,11})(?:-[^/]*)?\/?$/;

function useRenamedEventRedirect() {
  useEffect(() => {
    const match = EVENT_URL.exec(window.location.pathname);
    if (!match) return;
    let active = true;
    fetch(`/data/events/${match[1]}/${match[2]}.json`, { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { path?: unknown } | null) => {
        if (active && data && typeof data.path === "string" && data.path !== window.location.pathname) {
          window.location.replace(data.path);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);
}

export default function NotFoundPage() {
  useRenamedEventRedirect();
  return (
    <>
      <Helmet>
        <title>Page Not Found | ContestHunt</title>
        <meta name="robots" content="noindex" />
      </Helmet>

      <HeaderComponent noActive />
      <main>
        <section
          aria-labelledby="not-found-heading"
          className="font-rubik flex min-h-[calc(100svh-72px)] items-center justify-center bg-[#020202] px-4 pb-10 pt-24 text-center sm:px-5 md:px-8 lg:px-10"
        >
          <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
            <p className="text-sm font-semibold tracking-widest text-purple-500">404</p>

            <h1
              id="not-found-heading"
              className="mt-3 text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl md:text-5xl"
            >
              Page <span className="text-purple-500">not found</span>
            </h1>

            <p className="mt-4 max-w-md text-sm leading-6 text-white/60 md:text-base">
              The page you are looking for does not exist or may have moved. Try one of these
              sections instead.
            </p>

            <nav
              aria-label="Valid sections"
              className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {SECTIONS.map((section) => (
                <Link
                  key={section.to}
                  to={section.to}
                  onClick={() => window.scrollTo(0, 0)}
                  className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-4 py-4 text-left transition-colors duration-200 hover:border-purple-500/60 hover:bg-white/[0.05]"
                >
                  <span className="block text-base font-semibold text-white">{section.label}</span>
                  <span className="mt-1 block text-xs text-white/50">{section.hint}</span>
                </Link>
              ))}
            </nav>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
