import { useState } from "react";
import { Link } from "react-router-dom";
import { FOCUS } from "../homepage/ui";
import { formatDuration, formatIst, formatMode, type EventStatus } from "../../lib/events";
import type { EventSummary } from "../../lib/siteData";

// Small building blocks shared by the platform and event pages. They follow
// the listing pages' status colours (live = red, upcoming = purple,
// ended = faded white) and the homepage's hairline, low-chrome style.

export type Crumb = { label: string; to?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-white/45">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((item, index) => (
          <li key={`${index}-${item.label}`} className="flex min-w-0 items-center gap-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-white/20">
                /
              </span>
            )}
            {item.to ? (
              <Link to={item.to} className={`rounded transition-colors hover:text-white ${FOCUS}`}>
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="max-w-[16rem] truncate text-white/70 sm:max-w-md">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

const STATUS_STYLE: Record<EventStatus, { label: string; className: string; dot: string }> = {
  live: { label: "Live now", className: "border-red-500/30 bg-red-500/10 text-red-300", dot: "bg-red-400" },
  upcoming: { label: "Upcoming", className: "border-purple-500/30 bg-purple-500/10 text-purple-200", dot: "bg-purple-400" },
  ended: { label: "Ended", className: "border-white/10 bg-white/[0.04] text-white/50", dot: "bg-white/35" },
};

export function StatusPill({ status }: { status: EventStatus }) {
  const style = STATUS_STYLE[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-wider ${style.className}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  );
}

/**
 * One event in a hairline list. Times are IST so the prerendered HTML and the
 * hydration render match; the event page shows the viewer's local time.
 */
export function EventRow({ event, live }: { event: EventSummary; live: boolean }) {
  const mode = formatMode(event.mode);
  return (
    <li>
      <Link
        to={event.path}
        className={`group grid gap-1 rounded-lg py-4 sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6 ${FOCUS}`}
      >
        <span className="min-w-0">
          <span className="block text-[0.9375rem] font-medium text-white transition-colors group-hover:text-purple-300">
            {event.name}
          </span>
          <span className="mt-1 block text-xs text-white/45">
            {live ? `Ends ${formatIst(event.endTime)}` : `Starts ${formatIst(event.startTime)}`}
            {" · "}
            {formatDuration(event.endTime - event.startTime)}
            {mode ? ` · ${mode}` : ""}
          </span>
        </span>
        <span aria-hidden="true" className="hidden text-white/25 transition-colors group-hover:text-purple-300 sm:block">
          &rarr;
        </span>
      </Link>
    </li>
  );
}

/**
 * Shares the page URL with the Web Share API, or copies it. Gives inline
 * feedback instead of an alert().
 */
export function ShareButton({ title, url, className }: { title: string; url: string; className: string }) {
  const [message, setMessage] = useState<string | null>(null);

  const share = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setMessage("Link copied");
        return;
      }
      setMessage("Copy the link from the address bar");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      setMessage("Couldn't share. Copy the link from the address bar");
    }
  };

  return (
    <span className="inline-flex items-center gap-3">
      <button type="button" onClick={() => void share()} className={className}>
        Share
      </button>
      <span role="status" aria-live="polite" className="text-xs text-white/50">
        {message}
      </span>
    </span>
  );
}
