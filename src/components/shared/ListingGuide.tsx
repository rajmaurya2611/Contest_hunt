import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { CONTENT_H2_CLASS, FOCUS, TEXT_LINK_CLASS } from "../homepage/ui";
import { ArrowRightIcon } from "../homepage/icons";
import type { EventType } from "../../lib/events";
import { useSiteIndex } from "../../lib/useBuildData";

/**
 * SEO-010 / SEO-011 / CONTENT-002: editorial context for the listing pages.
 *
 * - <ListingLead> is one short paragraph directly under the H1, so the search,
 *   filters and cards stay above the fold.
 * - <ListingGuide> sits BELOW the listings: how statuses work, how to find an
 *   event, where registration happens, and links to platform pages. It is
 *   static, prerendered text; nothing is hidden behind interaction.
 * The copy itself is passed in by each page so it is never duplicated.
 */
export function ListingLead({ children }: { children: ReactNode }) {
  return <p className="-mt-2 mb-7 max-w-2xl text-[0.9375rem] leading-7 text-white/55">{children}</p>;
}

export type GuideItem = { term: string; text: ReactNode };

export function ListingGuide({
  type,
  headingId,
  heading,
  items,
  related,
}: {
  type: EventType;
  headingId: string;
  heading: string;
  items: GuideItem[];
  related: { label: string; to: string }[];
}) {
  const index = useSiteIndex();
  const platforms = (index?.platforms[type] ?? []).filter((p) => p.count > 0);
  const noun = type === "contests" ? "contests" : "hackathons";

  return (
    <section
      aria-labelledby={headingId}
      className="mt-16 border-t border-white/[0.08] pt-12 md:mt-20 md:pt-14"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <h2 id={headingId} className={`${CONTENT_H2_CLASS} sm:text-2xl`}>
            {heading}
          </h2>
        </div>

        <div className="lg:col-span-8">
          <dl className="divide-y divide-white/[0.07] border-y border-white/[0.07]">
            {items.map((item) => (
              <div key={item.term} className="grid gap-1 py-5 md:grid-cols-[11rem_1fr] md:gap-8">
                <dt className="text-sm font-semibold text-white">{item.term}</dt>
                <dd className="max-w-xl text-sm leading-6 text-white/55">{item.text}</dd>
              </div>
            ))}
          </dl>

          {platforms.length > 0 && (
            <div className="mt-10">
              <h3 className="text-sm font-semibold text-white">Browse {noun} by platform</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {platforms.map((p) => (
                  <li key={p.slug}>
                    <Link
                      to={p.path}
                      className={`inline-flex min-h-10 items-center rounded-full border border-white/10 px-4 text-sm text-white/70 transition-colors duration-200 hover:border-purple-400/40 hover:text-white ${FOCUS}`}
                    >
                      {p.name} {noun}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {related.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={`inline-flex min-h-11 items-center gap-1.5 ${TEXT_LINK_CLASS}`}>
                  {link.label}
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
