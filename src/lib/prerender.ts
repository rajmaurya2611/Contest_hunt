import { useSyncExternalStore } from "react";

/**
 * Support code for build-time prerendering (SEO-001).
 *
 * `scripts/prerender.mjs` fetches the public API once at build time and embeds
 * the RAW API responses in each generated page. Components parse those
 * payloads with their own normalizers, so the snapshot format is exactly the
 * API format. After hydration the components refresh from the live API.
 */

export type SeedKey =
  | "contests-feed"
  | "hackathons-feed"
  | "contests-home-upcoming"
  | "contests-home-live"
  | "hackathons-home-upcoming"
  | "hackathons-home-live";

/**
 * Build-time route data (ARCH-001). Unlike feed seeds these are static for the
 * lifetime of the deployed build, so they are read without being consumed.
 * - "site-index": platform pages and event paths (listing pages).
 * - "route-data": the payload of the current platform or event page.
 * - "not-found": true only in dist/404.html.
 */
export type BuildDataKey = "site-index" | "route-data" | "not-found";

export type Snapshot = Partial<Record<SeedKey | BuildDataKey, unknown>>;

export const SNAPSHOT_ELEMENT_ID = "contesthunt-snapshot";

let serverSnapshot: Snapshot | null = null;
let clientSnapshot: Snapshot | null | undefined;
const consumed = new Set<SeedKey>();

/** Server entry only: supplies the snapshot for the render in progress. */
export function setServerSnapshot(snapshot: Snapshot | null) {
  serverSnapshot = snapshot;
}

function readClientSnapshot(): Snapshot | null {
  if (clientSnapshot !== undefined) return clientSnapshot;
  try {
    const text = document.getElementById(SNAPSHOT_ELEMENT_ID)?.textContent;
    clientSnapshot = text ? (JSON.parse(text) as Snapshot) : null;
  } catch {
    clientSnapshot = null;
  }
  return clientSnapshot;
}

/**
 * Returns the raw API payload embedded at build time, or null. Pure, so it is
 * safe inside state initialisers. A seed is only offered until the component
 * that used it has mounted (see consumeSeed), so later SPA navigations start
 * from the normal loading state instead of reusing old build-time data.
 */
export function getSeed(key: SeedKey): unknown {
  if (typeof document === "undefined") return serverSnapshot?.[key] ?? null;
  if (consumed.has(key)) return null;
  return readClientSnapshot()?.[key] ?? null;
}

/**
 * Static build data embedded in the current document (or supplied to the
 * server render). Not consumed: callers must check that the payload belongs to
 * the current route (route-data carries its own `path`).
 */
export function getBuildData(key: BuildDataKey): unknown {
  if (typeof document === "undefined") return serverSnapshot?.[key] ?? null;
  return readClientSnapshot()?.[key] ?? null;
}

/** Call from a mount effect in the component that used the seed. */
export function consumeSeed(key: SeedKey) {
  consumed.add(key);
}

const subscribe = () => () => {};

/**
 * False on the server and during hydration, true afterwards. Use it for output
 * that depends on the current time or the viewer's timezone, so the first
 * client render matches the prerendered HTML exactly.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * Deterministic IST date-time ("21 Nov 2026, 05:30 pm IST") that does not depend
 * on the runtime's timezone or ICU data. Used only for the prerendered HTML and
 * the hydration render; the existing local-time formatting takes over afterwards.
 */
export function formatIstDateTime(unix: number): string {
  const date = new Date(unix * 1000 + 5.5 * 3600 * 1000);
  const hours24 = date.getUTCHours();
  const hours12 = hours24 % 12 || 12;
  const pad = (value: number) => String(value).padStart(2, "0");

  return `${pad(date.getUTCDate())} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}, ${pad(hours12)}:${pad(date.getUTCMinutes())} ${hours24 >= 12 ? "pm" : "am"} IST`;
}
