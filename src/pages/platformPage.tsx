import { Link, useLocation, useParams } from "react-router-dom";

import Footer from "../components/homepage/footer";
import HeaderComponent from "../components/homepage/header";
import { ArrowRightIcon } from "../components/homepage/icons";
import {
  BODY_TEXT_CLASS,
  CONTENT_H2_CLASS,
  EYEBROW_CLASS,
  PAGE_H1_CLASS,
  PAGE_SHELL_CLASS,
  TEXT_LINK_CLASS,
} from "../components/homepage/ui";
import { PageMeta } from "../components/SEO";
import { Breadcrumbs, EventRow } from "../components/shared/eventUi";
import { formatIst, platformPath, type EventType } from "../lib/events";
import { findProfile } from "../lib/platformProfiles";
import { useHydrated } from "../lib/prerender";
import type { PlatformPagePayload } from "../lib/siteData";
import { useRouteData } from "../lib/useBuildData";
import NotFoundPage from "./notfound";

const LISTING = {
  contests: { label: "Coding contests", path: "/contests", noun: "contests", single: "contest" },
  hackathons: { label: "Hackathons", path: "/hackathons", noun: "hackathons", single: "hackathon" },
} as const;

/**
 * SEO-013 / CONTENT-003: landing page for a reviewed platform profile at
 * /{type}/{platform}. Indexable only with enough current listings (decided at
 * build time); otherwise reachable but noindex.
 */
export default function PlatformPage({ type }: { type: EventType }) {
  const { platformSlug = "" } = useParams();
  const { pathname } = useLocation();
  const hydrated = useHydrated();

  const profile = findProfile(type, platformSlug);
  const path = platformPath(type, platformSlug);
  const state = useRouteData<PlatformPagePayload>(
    pathname,
    profile ? `/data/platforms/${type}/${profile.slug}.json` : null,
    (data) => data.kind === "platform" && data.path === path,
  );

  if (!profile || state.status === "missing") return <NotFoundPage />;

  const listing = LISTING[type];
  const heading = `${profile.name} ${listing.noun}`;

  if (state.status === "loading") {
    return (
      <>
        <HeaderComponent />
        <main className={PAGE_SHELL_CLASS} aria-busy="true">
          <div className="mx-auto max-w-5xl animate-pulse motion-reduce:animate-none">
            <div className="h-3 w-40 rounded bg-white/[0.06]" />
            <div className="mt-10 h-10 w-1/2 rounded bg-white/[0.06]" />
            <div className="mt-8 h-40 rounded-2xl bg-white/[0.04]" />
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const { events, siblings, indexable, builtAt } = state.data;
  const now = hydrated ? Math.floor(Date.now() / 1000) : builtAt;
  const live = events.filter((e) => e.startTime <= now && e.endTime >= now);
  const upcoming = events.filter((e) => e.startTime > now);

  return (
    <>
      <PageMeta
        title={`Upcoming ${heading} | ContestHunt`}
        description={profile.metaDescription}
        path={path}
        noindex={!indexable}
      />
      <HeaderComponent />
      <main className={PAGE_SHELL_CLASS}>
        <div className="mx-auto max-w-5xl">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/" },
              { label: listing.label, to: listing.path },
              { label: profile.name },
            ]}
          />

          <header className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                <img src={profile.logo} alt="" width={40} height={40} className="h-10 w-10 object-contain" />
                <p className={EYEBROW_CLASS}>{listing.label} · {profile.name}</p>
              </div>
              <h1 className={`${PAGE_H1_CLASS} mt-5`}>
                {profile.name} <span className="text-purple-500">{listing.noun}</span>
              </h1>
              <p className={`${BODY_TEXT_CLASS} mt-5 max-w-2xl`}>{profile.intro}</p>
              <p className={`${BODY_TEXT_CLASS} mt-3 max-w-2xl`}>{profile.listing}</p>
            </div>
            <p className="text-sm text-white/45 lg:text-right">
              Official site:{" "}
              <a href={profile.site} target="_blank" rel="noopener noreferrer" className={TEXT_LINK_CLASS}>
                {profile.siteLabel}
              </a>
            </p>
          </header>

          {live.length > 0 && (
            <section aria-labelledby="platform-live-heading" className="mt-14">
              <h2 id="platform-live-heading" className={CONTENT_H2_CLASS}>
                Live now <span className="text-sm font-normal text-white/40">({live.length})</span>
              </h2>
              <ul className="mt-3 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {live.map((event) => (
                  <EventRow key={event.id} event={event} live />
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="platform-upcoming-heading" className="mt-14">
            <h2 id="platform-upcoming-heading" className={CONTENT_H2_CLASS}>
              Upcoming <span className="text-sm font-normal text-white/40">({upcoming.length})</span>
            </h2>
            {upcoming.length > 0 ? (
              <ul className="mt-3 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {upcoming.map((event) => (
                  <EventRow key={event.id} event={event} live={false} />
                ))}
              </ul>
            ) : (
              <p className={`${BODY_TEXT_CLASS} mt-4 max-w-2xl`}>
                No upcoming {profile.name} {listing.noun} are listed right now. New {listing.noun} appear here once{" "}
                {profile.name} announces them; you can also check{" "}
                <a href={profile.site} target="_blank" rel="noopener noreferrer" className={TEXT_LINK_CLASS}>
                  {profile.siteLabel}
                </a>{" "}
                directly.
              </p>
            )}
            <p className="mt-3 text-xs text-white/35">
              Times in IST. List updated {formatIst(builtAt).split(",")[0]}; open a {listing.single} for its details
              and the link to {profile.name}.
            </p>
          </section>

          <section aria-labelledby="platform-more-heading" className="mt-14 border-t border-white/[0.08] pt-8">
            <h2 id="platform-more-heading" className={CONTENT_H2_CLASS}>
              Keep exploring
            </h2>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <li>
                <Link to={listing.path} className={`inline-flex min-h-11 items-center gap-1.5 ${TEXT_LINK_CLASS}`}>
                  All {listing.label.toLowerCase()} with search, filters and calendar
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </li>
              {siblings.map((sibling) => (
                <li key={sibling.path}>
                  <Link to={sibling.path} className={`inline-flex min-h-11 items-center ${TEXT_LINK_CLASS}`}>
                    {sibling.name} {listing.noun}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs leading-5 text-white/35">
              ContestHunt is independent and is not affiliated with or endorsed by {profile.name}.
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
