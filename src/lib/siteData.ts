import {
  ENDED_GRACE_SECONDS,
  PLATFORM_MIN_CURRENT_EVENTS,
  eventPath,
  eventStatus,
  isEventIndexable,
  normalizeEvent,
  platformPath,
  type EventRecord,
  type EventType,
  type RawEvent,
} from "./events";
import { PLATFORM_PROFILES, findProfileForPlatform } from "./platformProfiles";

/**
 * Build-time route data (ARCH-001). Computed once per build from the full list
 * catalogues and consumed by the prerender script and, through embedded
 * snapshots / `public` JSON files, by the browser.
 */

export type EventSummary = {
  id: number;
  name: string;
  path: string;
  platform: string;
  startTime: number;
  endTime: number;
  mode: string | null;
};

export type EventPagePayload = {
  kind: "event";
  path: string;
  indexable: boolean;
  /** Build time (unix seconds): the prerendered status is computed for it. */
  builtAt: number;
  event: EventRecord;
  /** Platform landing page, if one is published for this event's platform. */
  platformPage: { name: string; path: string } | null;
  /** Up to 4 other current events from the same platform. */
  related: EventSummary[];
};

export type PlatformPagePayload = {
  kind: "platform";
  path: string;
  type: EventType;
  slug: string;
  indexable: boolean;
  /** Current (upcoming or live at build time) events, soonest first. */
  events: EventSummary[];
  /** Sibling platform pages of the same type (for internal links). */
  siblings: { name: string; path: string }[];
  builtAt: number;
};

export type SiteIndex = {
  builtAt: number;
  /** Platform pages per type, in profile order. */
  platforms: Record<EventType, { slug: string; name: string; path: string; count: number; indexable: boolean }[]>;
  /** id → canonical path for every generated event page, per type. */
  eventPaths: Record<EventType, Record<string, string>>;
};

export type SiteData = {
  index: SiteIndex;
  events: EventPagePayload[];
  platforms: PlatformPagePayload[];
};

function summary(event: EventRecord): EventSummary {
  return {
    id: event.id,
    name: event.name,
    path: eventPath(event),
    platform: event.platform,
    startTime: event.startTime,
    endTime: event.endTime,
    mode: event.mode,
  };
}

/** Dedupes by id, keeping the most recently updated record. */
function dedupe(records: EventRecord[]): EventRecord[] {
  const byId = new Map<number, EventRecord>();
  for (const record of records) {
    const existing = byId.get(record.id);
    if (!existing || (record.updatedAt ?? "") > (existing.updatedAt ?? "")) byId.set(record.id, record);
  }
  return Array.from(byId.values());
}

export function buildSiteData(
  catalogues: Record<EventType, RawEvent[]>,
  nowSeconds: number,
): SiteData {
  const index: SiteIndex = {
    builtAt: nowSeconds,
    platforms: { contests: [], hackathons: [] },
    eventPaths: { contests: {}, hackathons: {} },
  };
  const eventPages: EventPagePayload[] = [];
  const platformPages: PlatformPagePayload[] = [];

  for (const type of ["contests", "hackathons"] as EventType[]) {
    const records = dedupe(
      catalogues[type]
        .map((raw) => normalizeEvent(raw, type))
        .filter((e): e is EventRecord => e !== null && e.isActive !== false),
    );

    // Pages exist for current events and for events that ended recently.
    const published = records
      .filter((e) => eventStatus(e, nowSeconds) !== "ended" || e.endTime >= nowSeconds - ENDED_GRACE_SECONDS)
      .sort((a, b) => a.startTime - b.startTime || a.id - b.id);

    const current = published.filter((e) => eventStatus(e, nowSeconds) !== "ended");

    // Platform pages: only for reviewed profiles.
    const profiles = PLATFORM_PROFILES.filter((p) => p.type === type);
    const currentByProfile = new Map<string, EventRecord[]>();
    for (const event of current) {
      const profile = findProfileForPlatform(type, event.platform);
      if (!profile) continue;
      const list = currentByProfile.get(profile.slug) ?? [];
      list.push(event);
      currentByProfile.set(profile.slug, list);
    }

    index.platforms[type] = profiles.map((p) => {
      const count = currentByProfile.get(p.slug)?.length ?? 0;
      return {
        slug: p.slug,
        name: p.name,
        path: platformPath(type, p.slug),
        count,
        indexable: count >= PLATFORM_MIN_CURRENT_EVENTS,
      };
    });

    for (const entry of index.platforms[type]) {
      platformPages.push({
        kind: "platform",
        path: entry.path,
        type,
        slug: entry.slug,
        indexable: entry.indexable,
        events: (currentByProfile.get(entry.slug) ?? []).map(summary),
        siblings: index.platforms[type]
          .filter((s) => s.slug !== entry.slug && s.count > 0)
          .map((s) => ({ name: s.name, path: s.path })),
        builtAt: nowSeconds,
      });
    }

    const usedPaths = new Set<string>();
    for (const event of published) {
      const path = eventPath(event);
      // Ids are unique per type, so a path collision means bad data: skip it
      // rather than publish two different events at one URL.
      if (usedPaths.has(path)) continue;
      usedPaths.add(path);
      index.eventPaths[type][String(event.id)] = path;

      const profile = findProfileForPlatform(type, event.platform);
      const platformEntry = profile ? index.platforms[type].find((p) => p.slug === profile.slug) : undefined;
      eventPages.push({
        kind: "event",
        path,
        indexable: isEventIndexable(event, nowSeconds),
        builtAt: nowSeconds,
        event,
        platformPage: platformEntry && platformEntry.count > 0 ? { name: platformEntry.name, path: platformEntry.path } : null,
        related: current
          .filter((e) => e.platform === event.platform && e.id !== event.id)
          .slice(0, 4)
          .map(summary),
      });
    }
  }

  return { index, events: eventPages, platforms: platformPages };
}
