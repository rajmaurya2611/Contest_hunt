import { useEffect } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import Footer from "../components/homepage/footer";
import HeaderComponent from "../components/homepage/header";
import { ArrowRightIcon } from "../components/homepage/icons";
import {
  BODY_TEXT_CLASS,
  BTN_SOLID,
  BTN_TINT,
  CONTENT_H2_CLASS,
  PAGE_H1_CLASS,
  PAGE_SHELL_CLASS,
  TEXT_LINK_CLASS,
} from "../components/homepage/ui";
import { PageMeta } from "../components/SEO";
import { Breadcrumbs, EventRow, ShareButton, StatusPill } from "../components/shared/eventUi";
import {
  absoluteUrl,
  eventMetaDescription,
  eventStatus,
  formatDuration,
  formatIsoDate,
  formatIst,
  formatLocal,
  formatMode,
  googleCalendarUrl,
  isTruncatedDescription,
  parseEventSegment,
  substantiveDescription,
  type EventType,
} from "../lib/events";
import { useHydrated } from "../lib/prerender";
import type { EventPagePayload } from "../lib/siteData";
import { normalisePath, useRouteData } from "../lib/useBuildData";
import NotFoundPage from "./notfound";

const LISTING = {
  contests: { label: "Coding contests", path: "/contests", kind: "coding contest", short: "contest" },
  hackathons: { label: "Hackathons", path: "/hackathons", kind: "hackathon", short: "hackathon" },
} as const;

const DESCRIPTION_PREVIEW_CHARS = 900;

/**
 * SEO-014: one page per current event, at /{type}/{platform}/{id}-{slug}.
 * Generated at build time from the list catalogue; see docs/architecture.
 */
export default function EventPage({ type }: { type: EventType }) {
  const { eventSlug = "" } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const hydrated = useHydrated();

  const parsed = parseEventSegment(eventSlug);
  const state = useRouteData<EventPagePayload>(
    pathname,
    parsed ? `/data/events/${type}/${parsed.id}.json` : null,
    (data) => data.kind === "event" && data.event.type === type && data.event.id === parsed?.id,
  );

  // An old slug (renamed event) or a different platform segment resolves to
  // the same id: move to the canonical URL instead of showing a duplicate.
  const canonicalPath = state.status === "ready" ? state.data.path : null;
  useEffect(() => {
    if (canonicalPath && normalisePath(pathname) !== canonicalPath) {
      navigate(canonicalPath, { replace: true });
    }
  }, [canonicalPath, pathname, navigate]);

  if (state.status === "missing") return <NotFoundPage />;

  if (state.status === "loading") {
    return (
      <>
        <HeaderComponent />
        <main className={PAGE_SHELL_CLASS} aria-busy="true">
          <div className="mx-auto max-w-5xl animate-pulse motion-reduce:animate-none">
            <div className="h-3 w-48 rounded bg-white/[0.06]" />
            <div className="mt-10 h-10 w-3/4 rounded bg-white/[0.06]" />
            <div className="mt-8 h-32 rounded-2xl bg-white/[0.04]" />
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const { event, platformPage, related, indexable, builtAt } = state.data;
  const listing = LISTING[type];
  const now = hydrated ? Math.floor(Date.now() / 1000) : builtAt;
  const status = eventStatus(event, now);
  const description = substantiveDescription(event);
  const descriptionPreview =
    description && description.length > DESCRIPTION_PREVIEW_CHARS
      ? `${description.slice(0, DESCRIPTION_PREVIEW_CHARS).replace(/\s+\S*$/, "")}…`
      : description;
  const mode = type === "hackathons" ? formatMode(event.mode) : null;
  const updated = formatIsoDate(event.updatedAt);
  const time = (unix: number) => (hydrated ? formatLocal(unix) : formatIst(unix, true));

  const title = `${event.name} (${event.platform}) · ${formatIst(event.startTime).split(",")[0]} | ContestHunt`;

  const facts: { label: string; value: string }[] = [
    { label: status === "live" ? "Started" : "Starts", value: time(event.startTime) },
    { label: status === "ended" ? "Ended" : "Ends", value: time(event.endTime) },
    { label: "Duration", value: formatDuration(event.duration) },
    { label: "Platform", value: event.platform },
  ];
  if (mode) facts.push({ label: "Mode", value: mode });
  if (type === "hackathons" && event.location && event.location.toLowerCase() !== "online") {
    facts.push({ label: "Location", value: event.location });
  }
  if (event.prize) facts.push({ label: "Prize", value: event.prize });

  return (
    <>
      <PageMeta title={title} description={eventMetaDescription(event, builtAt)} path={state.data.path} noindex={!indexable} />
      <HeaderComponent />
      <main className={PAGE_SHELL_CLASS}>
        <article aria-labelledby="event-heading" className="mx-auto max-w-5xl">
          <Breadcrumbs
            items={[
              { label: "Home", to: "/" },
              { label: listing.label, to: listing.path },
              ...(platformPage ? [{ label: platformPage.name, to: platformPage.path }] : []),
              { label: event.name },
            ]}
          />

          <header className="mt-10">
            <div className="flex flex-wrap items-center gap-3 text-sm text-white/55">
              <StatusPill status={status} />
              <span>
                {event.platform} {listing.short}
              </span>
            </div>
            <h1 id="event-heading" className={`${PAGE_H1_CLASS} mt-5 max-w-4xl break-words`}>
              {event.name}
            </h1>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <a href={event.url} target="_blank" rel="noopener noreferrer" className={`${BTN_SOLID} gap-2`}>
                Open on {event.platform}
                <span aria-hidden="true">↗</span>
              </a>
              {status !== "ended" && (
                <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className={BTN_TINT}>
                  Add to Google Calendar
                </a>
              )}
              <ShareButton title={event.name} url={absoluteUrl(state.data.path)} className={BTN_TINT} />
            </div>
          </header>

          {status === "ended" && (
            <p className="mt-8 rounded-2xl border border-white/10 bg-white/[0.03] px-5 py-4 text-sm leading-6 text-white/65">
              This {listing.kind} has ended. The original page on {event.platform} may still have results or
              details. For upcoming events, see <Link to={listing.path} className={TEXT_LINK_CLASS}>{listing.label.toLowerCase()}</Link>.
            </p>
          )}

          {event.banner && type === "hackathons" && (
            <img
              src={event.banner}
              alt=""
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="mt-10 aspect-[16/7] max-h-[26rem] w-full rounded-3xl bg-white/[0.03] object-cover ring-1 ring-white/[0.07]"
            />
          )}

          <section aria-labelledby="event-details-heading" className="mt-12">
            <h2 id="event-details-heading" className={CONTENT_H2_CLASS}>
              Key details
            </h2>
            <dl className="mt-5 grid border-t border-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label} className="border-b border-white/[0.08] py-4 sm:pr-6">
                  <dt className="text-xs uppercase tracking-[0.14em] text-white/40">{fact.label}</dt>
                  <dd className="mt-1.5 break-words text-[0.9375rem] text-white/85">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-xs text-white/35">
              {hydrated ? "Times are in your device's time zone." : "Times are in Indian Standard Time (IST)."}
            </p>
          </section>

          <section aria-labelledby="event-about-heading" className="mt-12 max-w-3xl">
            <h2 id="event-about-heading" className={CONTENT_H2_CLASS}>
              About this {listing.kind}
            </h2>
            {descriptionPreview ? (
              <>
                <p className={`${BODY_TEXT_CLASS} mt-4 whitespace-pre-line`}>{descriptionPreview}</p>
                <p className="mt-3 text-xs text-white/40">
                  From the organiser's listing on {event.platform}.
                  {(description !== descriptionPreview || isTruncatedDescription(description ?? "")) && (
                    <>
                      {" "}
                      <a href={event.url} target="_blank" rel="noopener noreferrer" className={TEXT_LINK_CLASS}>
                        Read the full description
                      </a>
                    </>
                  )}
                </p>
              </>
            ) : (
              <p className={`${BODY_TEXT_CLASS} mt-4`}>
                The {event.platform} listing doesn't include a description we can show here. Rules, eligibility and
                any prizes are on the original page.
              </p>
            )}
          </section>

          <section aria-labelledby="event-source-heading" className="mt-12 max-w-3xl border-t border-white/[0.08] pt-8">
            <h2 id="event-source-heading" className={CONTENT_H2_CLASS}>
              Where this listing comes from
            </h2>
            <p className={`${BODY_TEXT_CLASS} mt-4`}>
              ContestHunt lists this {listing.kind} from {event.platform}. Registration happens on {event.platform},
              and the organiser's page is the final word on timings, rules and eligibility.
              {updated ? ` This listing was last updated in ContestHunt on ${updated}.` : ""}
            </p>
          </section>

          {related.length > 0 && (
            <section aria-labelledby="event-related-heading" className="mt-12">
              <h2 id="event-related-heading" className={CONTENT_H2_CLASS}>
                More on {event.platform}
              </h2>
              <ul className="mt-3 divide-y divide-white/[0.07] border-y border-white/[0.07]">
                {related.map((item) => (
                  <EventRow key={item.id} event={item} live={item.startTime <= now} />
                ))}
              </ul>
            </section>
          )}

          <nav aria-label="Related pages" className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {platformPage && (
              <Link to={platformPage.path} className={`inline-flex min-h-11 items-center gap-1.5 ${TEXT_LINK_CLASS}`}>
                All {platformPage.name} {type === "contests" ? "contests" : "hackathons"}
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link to={listing.path} className={`inline-flex min-h-11 items-center gap-1.5 ${TEXT_LINK_CLASS}`}>
              Browse all {listing.label.toLowerCase()}
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </nav>
        </article>
      </main>
      <Footer />
    </>
  );
}
