/**
 * Shared event model, URL rules and content-quality gates (ARCH-001, SEO-013,
 * SEO-014, CONTENT-005).
 *
 * Used by the browser bundle AND by the build-time prerender (through
 * `src/entry-server.tsx`), so URL generation and indexation decisions have one
 * source of truth. Framework-free: no React imports here.
 *
 * Data source: the public contests and hackathons list endpoints
 * (`VITE_CONTESTS_API_URL`, `VITE_HACKATHONS_API_URL`). No by-id endpoint is
 * used or assumed; every event page is generated from the list catalogue at
 * build time and identified by the API record `id`.
 */

export type EventType = "contests" | "hackathons";
export type EventStatus = "upcoming" | "live" | "ended";

/** Raw API record (fields as returned by the list endpoints). */
export type RawEvent = Record<string, unknown>;

export type EventRecord = {
  id: number;
  type: EventType;
  name: string;
  url: string;
  platform: string;
  startTime: number;
  endTime: number;
  duration: number;
  /** Status as reported by the API, normalised; `null` if absent/unknown. */
  apiStatus: EventStatus | null;
  description: string;
  banner: string | null;
  mode: string | null;
  location: string | null;
  prize: string | null;
  isActive: boolean | null;
  updatedAt: string | null;
};

export const SITE_ORIGIN = "https://contesthunt.in";

/** Ended events stay reachable (noindex) for this long after they end. */
export const ENDED_GRACE_SECONDS = 30 * 24 * 3600;

/** A platform page is indexable only with at least this many current events. */
export const PLATFORM_MIN_CURRENT_EVENTS = 3;

/** Minimum cleaned description length for an indexable event page. */
export const EVENT_MIN_DESCRIPTION_CHARS = 160;

// ─── Primitive coercion ──────────────────────────────────────────────────────

function toNumber(value: unknown): number | null {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  return Number.isFinite(n) ? n : null;
}

function toText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim();
  return text ? text : null;
}

const EMPTY_MARKERS = new Set(["nill", "nil", "null", "none", "n/a", "na", "-", "undefined", "tba"]);

function meaningful(value: string | null): string | null {
  if (!value) return null;
  return EMPTY_MARKERS.has(value.trim().toLowerCase()) ? null : value;
}

function toApiStatus(value: unknown): EventStatus | null {
  const v = toText(value)?.toLowerCase();
  if (v === "ongoing" || v === "active" || v === "live") return "live";
  if (v === "upcoming") return "upcoming";
  if (v === "ended" || v === "past") return "ended";
  return null;
}

function formatPrize(raw: RawEvent): string | null {
  const pool = raw.prize_pool;
  if (typeof pool === "number" && Number.isFinite(pool)) return String(pool);
  const poolText = meaningful(toText(pool));
  if (poolText) return poolText;

  const amount = toNumber(typeof raw.amount === "string" ? raw.amount.replace(/,/g, "") : raw.amount);
  if (amount === null || amount <= 0) return null;
  const currency = toText(raw.currency)?.toUpperCase();
  if (!currency) return null;
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

/**
 * Normalises one API record. Returns null for rows that cannot be shown
 * honestly (missing id, name, link or times, or an end before the start).
 */
export function normalizeEvent(raw: RawEvent, type: EventType): EventRecord | null {
  const id = toNumber(raw.id);
  const name = toText(raw.name);
  const url = toText(raw.url);
  const startTime = toNumber(raw.start_time);
  const endTime = toNumber(raw.end_time);
  if (id === null || !Number.isInteger(id) || id <= 0) return null;
  if (!name || !url || !/^https?:\/\//i.test(url)) return null;
  if (startTime === null || endTime === null || endTime < startTime) return null;

  const duration = toNumber(raw.duration);
  return {
    id,
    type,
    name,
    url,
    platform: toText(raw.platform_name) ?? "Unknown",
    startTime,
    endTime,
    duration: duration !== null && duration >= 0 ? duration : endTime - startTime,
    apiStatus: toApiStatus(raw.status),
    description: toText(raw.description) ?? "",
    banner: meaningful(toText(raw.banner)),
    mode: meaningful(toText(raw.mode))?.toLowerCase() ?? null,
    location: meaningful(toText(raw.location)),
    prize: formatPrize(raw),
    isActive: typeof raw.is_active === "boolean" ? raw.is_active : null,
    updatedAt: toText(raw.updated_at),
  };
}

// ─── Status ──────────────────────────────────────────────────────────────────

/**
 * Status from the event's own times. Times win over the API status because
 * the API status is a snapshot that can be older than the page view.
 */
export function eventStatus(event: Pick<EventRecord, "startTime" | "endTime">, nowSeconds: number): EventStatus {
  if (nowSeconds < event.startTime) return "upcoming";
  if (nowSeconds <= event.endTime) return "live";
  return "ended";
}

// ─── Description cleaning and quality ────────────────────────────────────────

function collectStructuredText(value: unknown, output: string[]) {
  if (!value) return;
  if (Array.isArray(value)) {
    value.forEach((item) => collectStructuredText(item, output));
    return;
  }
  if (typeof value !== "object") return;
  const record = value as { text?: unknown; children?: unknown };
  if (typeof record.text === "string" && record.text.trim()) output.push(record.text.trim());
  if (record.children) collectStructuredText(record.children, output);
}

/**
 * Plain-text description: parses Slate-style JSON (LeetCode), strips Markdown
 * and drops values that are clearly not prose (Python-style dict dumps, "nill").
 */
export function cleanDescription(text: string): string {
  if (!text) return "";
  // Drop a leading Python-style metadata dump, e.g. "[{'id': '…', 'track': '…'}] "
  // (seen on TopCoder records); the prose that follows it is kept.
  let source = text.trim().replace(/^\[\{'[^\]]*\}\]\s*/, "");
  if (meaningful(source) === null) return "";

  if ((source.startsWith("[") && source.endsWith("]")) || (source.startsWith("{") && source.endsWith("}"))) {
    try {
      const parts: string[] = [];
      collectStructuredText(JSON.parse(source), parts);
      source = parts.join(" ");
    } catch {
      // Python-style repr (single quotes) or other machine output: not prose.
      if (/^[[{]\s*\{?\s*'/.test(source)) return "";
    }
  }

  return source
    .replace(/<[^>]+>/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/#{1,6}\s*/g, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[(.*?)\]\([^)]*\)/g, "$1")
    .replace(/^>\s*/gm, "")
    // Organiser text often carries emoji; the site's UI rule is no emoji.
    .replace(/\p{Extended_Pictographic}|\u{FE0F}|\u{200D}|\u{20E3}/gu, "")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * True when the description only restates the name/platform, which the
 * ingestion produces when the source has no description
 * (e.g. "AtCoder contest: AtCoder Beginner Contest 486",
 * "404 Afterhours - Unstop opportunity: <name>").
 */
export function isTemplatedDescription(description: string, event: Pick<EventRecord, "name" | "platform">): boolean {
  const d = description.trim().toLowerCase();
  if (!d) return true;
  const name = event.name.trim().toLowerCase();
  if (d === name) return true;
  if (d.endsWith(name) && d.length - name.length < 80) return true;
  if (/ opportunity: /.test(d) && d.length < 200) return true;
  return false;
}

/** The ingestion truncates long descriptions and appends "...". */
export function isTruncatedDescription(text: string): boolean {
  return /(\.\.\.|…)\s*$/.test(text.trim());
}

export function substantiveDescription(event: EventRecord): string | null {
  const cleaned = cleanDescription(event.description);
  if (!cleaned || isTemplatedDescription(cleaned, event)) return null;
  return cleaned;
}

/**
 * Indexation gate for an event page. An event page is always reachable while
 * it is generated, but only indexable when it says more than the listing card.
 */
export function isEventIndexable(event: EventRecord, nowSeconds: number): boolean {
  if (eventStatus(event, nowSeconds) === "ended") return false;
  if (event.isActive === false) return false;
  const description = substantiveDescription(event);
  return description !== null && description.length >= EVENT_MIN_DESCRIPTION_CHARS;
}

// ─── Slugs and paths ─────────────────────────────────────────────────────────

/** Lowercase ASCII slug; empty string if the text has no Latin letters/digits. */
export function slugify(text: string, maxLength = 60): string {
  const base = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (base.length <= maxLength) return base;
  const cut = base.slice(0, maxLength);
  const lastDash = cut.lastIndexOf("-");
  return (lastDash > 20 ? cut.slice(0, lastDash) : cut).replace(/-+$/g, "");
}

export function platformSlug(platformName: string): string {
  return slugify(platformName, 40) || "other";
}

/**
 * Canonical event path: /{type}/{platform-slug}/{id}-{name-slug}.
 * The numeric id is the identity; the slug is descriptive only. Names with no
 * Latin characters fall back to "contest"/"hackathon".
 */
export function eventPath(event: Pick<EventRecord, "id" | "type" | "name" | "platform">): string {
  const fallback = event.type === "contests" ? "contest" : "hackathon";
  return `/${event.type}/${platformSlug(event.platform)}/${event.id}-${slugify(event.name) || fallback}`;
}

export function platformPath(type: EventType, slug: string): string {
  return `/${type}/${slug}`;
}

/** Parses the trailing "{id}-{slug}" segment. Returns null if malformed. */
export function parseEventSegment(segment: string): { id: number } | null {
  const match = /^([1-9][0-9]{0,11})(?:-[a-z0-9]+(?:-[a-z0-9]+)*)?$/.exec(segment);
  return match ? { id: Number(match[1]) } : null;
}

export function absoluteUrl(path: string): string {
  return `${SITE_ORIGIN}${path === "/" ? "/" : path}`;
}

// ─── Formatting (deterministic for prerendering) ─────────────────────────────

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "Sat, 28 Nov 2026, 02:50 am IST" without depending on the runtime timezone. */
export function formatIst(unix: number, withWeekday = false): string {
  const d = new Date(unix * 1000 + 5.5 * 3600 * 1000);
  const h24 = d.getUTCHours();
  const pad = (n: number) => String(n).padStart(2, "0");
  const day = `${pad(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const time = `${pad(h24 % 12 || 12)}:${pad(d.getUTCMinutes())} ${h24 >= 12 ? "pm" : "am"} IST`;
  return `${withWeekday ? `${WEEKDAYS[d.getUTCDay()]}, ` : ""}${day}, ${time}`;
}

/** Viewer-local date and time (client only, after hydration). */
export function formatLocal(unix: number): string {
  return new Date(unix * 1000).toLocaleString("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZoneName: "short",
  });
}

export function formatDuration(seconds: number): string {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (d > 0) return h > 0 ? `${d}d ${h}h` : `${d}d`;
  if (h > 0) return m > 0 ? `${h}h ${m}m` : `${h}h`;
  return `${Math.max(m, 0)}m`;
}

export function formatMode(mode: string | null): string | null {
  if (!mode) return null;
  if (mode === "offline") return "In person";
  if (mode === "online") return "Online";
  if (mode === "hybrid") return "Hybrid";
  return mode.charAt(0).toUpperCase() + mode.slice(1);
}

export function formatIsoDate(iso: string | null): string | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  const d = new Date(t + 5.5 * 3600 * 1000);
  return `${String(d.getUTCDate()).padStart(2, "0")} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function googleCalendarUrl(event: EventRecord): string {
  const toCal = (unix: number) => new Date(unix * 1000).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const details = `${event.platform} ${event.type === "contests" ? "contest" : "hackathon"}.\n\nOriginal page: ${event.url}`;
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(event.name)}` +
    `&dates=${toCal(event.startTime)}/${toCal(event.endTime)}` +
    `&details=${encodeURIComponent(details)}` +
    `&location=${encodeURIComponent(event.location ?? event.platform)}`
  );
}

/**
 * Short meta description built only from verified fields. Phrased for the
 * event's status at `nowSeconds` (the build time for prerendered pages).
 */
export function eventMetaDescription(event: EventRecord, nowSeconds: number): string {
  const kind = event.type === "contests" ? "coding contest" : "hackathon";
  const at = (unix: number) => formatIst(unix).replace(/, (\d\d:\d\d [ap]m) IST$/, " at $1 IST");
  const status = eventStatus(event, nowSeconds);
  let text = `${event.name} is a ${kind} on ${event.platform}`;
  if (status === "upcoming") text += `, starting ${at(event.startTime)} (duration ${formatDuration(event.duration)}).`;
  else if (status === "live") text += `, running until ${at(event.endTime)}.`;
  else text += `. It ended on ${at(event.endTime)}.`;
  const mode = formatMode(event.mode);
  if (mode && event.type === "hackathons") text += ` ${mode}${event.location && mode !== "Online" ? `, ${event.location.split(",").slice(-3).join(",").trim()}` : ""}.`;
  text += " See the details and open the official page.";
  return text.length > 300 ? `${text.slice(0, 297)}...` : text;
}
