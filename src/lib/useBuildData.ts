import { useEffect, useState } from "react";
import { getBuildData } from "./prerender";
import { slugify, type EventType } from "./events";
import type { SiteIndex } from "./siteData";

/**
 * Client access to build-time route data (ARCH-001).
 *
 * Prerendered pages embed their data in the snapshot, so the first render
 * (server and hydration) is identical. After client-side navigation there is
 * no embedded data for the new route, so the same payload is fetched from the
 * static JSON files written by scripts/prerender.mjs under /data/.
 */

let siteIndexCache: SiteIndex | null = null;
let siteIndexRequest: Promise<SiteIndex | null> | null = null;

function embeddedSiteIndex(): SiteIndex | null {
  const value = getBuildData("site-index");
  return value && typeof value === "object" ? (value as SiteIndex) : null;
}

function loadSiteIndex(): Promise<SiteIndex | null> {
  if (!siteIndexRequest) {
    siteIndexRequest = fetch("/data/site-index.json", { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? (r.json() as Promise<SiteIndex>) : null))
      .catch(() => null)
      .then((value) => {
        siteIndexCache = value;
        return value;
      });
  }
  return siteIndexRequest;
}

/** Platform pages and event paths. Null until available; never throws. */
export function useSiteIndex(): SiteIndex | null {
  const [index, setIndex] = useState<SiteIndex | null>(() => embeddedSiteIndex() ?? siteIndexCache);

  useEffect(() => {
    if (index) return;
    let active = true;
    void loadSiteIndex().then((value) => {
      if (active && value) setIndex(value);
    });
    return () => {
      active = false;
    };
  }, [index]);

  return index;
}

/**
 * Canonical event page path for a listing card, if one was generated. The
 * name check guards against cards whose id is a fallback (the hackathons
 * normaliser uses the row index when the API omits an id).
 */
export function useEventPagePath(type: EventType, id: number, name: string): string | null {
  const index = useSiteIndex();
  const path = index?.eventPaths[type][String(id)] ?? null;
  if (!path) return null;
  const expected = `${id}-${slugify(name) || (type === "contests" ? "contest" : "hackathon")}`;
  return path.endsWith(`/${expected}`) ? path : null;
}

export type RouteDataState<T> =
  | { status: "ready"; data: T }
  | { status: "loading" }
  | { status: "missing" };

export function normalisePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/**
 * Payload for a platform or event page. `matches` decides whether embedded
 * data belongs to this route; `jsonUrl` is the static fallback (null when the
 * URL cannot correspond to any generated page).
 */
export function useRouteData<T extends { path: string }>(
  path: string,
  jsonUrl: string | null,
  matches: (data: T) => boolean,
): RouteDataState<T> {
  const [state, setState] = useState<RouteDataState<T>>(() => {
    const embedded = getBuildData("route-data") as T | null;
    if (embedded && typeof embedded === "object" && matches(embedded)) return { status: "ready", data: embedded };
    return jsonUrl ? { status: "loading" } : { status: "missing" };
  });

  useEffect(() => {
    if (state.status === "ready" && matches(state.data)) return;
    if (!jsonUrl) {
      setState({ status: "missing" });
      return;
    }
    let active = true;
    setState({ status: "loading" });
    fetch(jsonUrl, { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? (r.json() as Promise<T>) : null))
      .catch(() => null)
      .then((data) => {
        if (!active) return;
        setState(data && matches(data) ? { status: "ready", data } : { status: "missing" });
      });
    return () => {
      active = false;
    };
    // `matches` is derived from `path`; re-run only when the route changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, jsonUrl]);

  // Never return another route's data while the new route is loading.
  if (state.status === "ready" && !matches(state.data)) {
    return jsonUrl ? { status: "loading" } : { status: "missing" };
  }
  return state;
}
