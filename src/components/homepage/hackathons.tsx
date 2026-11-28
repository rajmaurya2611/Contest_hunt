"use client";

import {
  useEffect,
  useState,
  type SyntheticEvent,
} from "react";
import { Link } from "react-router-dom";
import {
  consumeSeed,
  formatIstDateTime,
  getSeed,
  useHydrated,
} from "../../lib/prerender";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import {
  BTN_TINT,
  CONTAINER_CLASS,
  H2_CLASS,
  SECTION_CLASS,
  SECTION_HEADER_CLASS,
} from "./ui";

// Change if your main hackathon page route is different
const HACKATHON_PAGE_HREF = "/hackathons";

// Put your file here: public/animations/cat.lottie
const LOTTIE_SRC = "/animations/programming and website-purple.lottie";

// ─── Types ────────────────────────────────────────────────────────────────────

type ApiHackathonStatus = "ongoing" | "upcoming" | "ended";

interface ApiHackathon {
  id: number;
  name: string;
  url: string;
  start_time: number;
  end_time: number;
  duration: number;
  description: string | null;
  platform_id: number;
  category_id: number;
  banner: string | null;
  mode: string | null;
  location: string | null;
  prize_pool: string | number | null;
  amount: number | string | null;
  currency: string | null;
  difficulty: string | null;
  tags: string[] | string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  platform_name: string;
  category_name: string;
  status: ApiHackathonStatus;
}

interface HackathonApiResponse {
  success: boolean;
  data: ApiHackathon[];
  message?: string;
  timestamp?: string;
  pagination?: {
    total?: number;
    limit?: number;
    offset?: number;
    has_more?: boolean;
  };
}

interface Hackathon {
  id: number;
  name: string;
  platform: string;
  platform_id: number;
  url: string;
  start_time: number;
  end_time: number;
  duration: number;
  description: string;
  created_at: string;
  hackathon_banner?: string;
  mode?: string | null;
  location?: string | null;
  prize_pool?: string | number | null;
  amount?: string | number | null;
  currency?: string | null;
  difficulty?: string | null;
  tags?: string[] | string | null;
  category_name?: string | null;
  api_status?: ApiHackathonStatus;
}

type HackathonCardVariant = "upcoming" | "live";

// ─── Platform config ──────────────────────────────────────────────────────────

const PLATFORM_META: Record<
  string,
  { label: string; badge: string; dot: string; logo: string }
> = {
  devfolio: {
    label: "Devfolio",
    badge: "text-violet-400",
    dot: "bg-violet-400",
    logo: "/icons/devfolio.png",
  },
  devpost: {
    label: "Devpost",
    badge: "text-blue-400",
    dot: "bg-blue-400",
    logo: "/icons/devpost.png",
  },
  unstop: {
    label: "Unstop",
    badge: "text-pink-400",
    dot: "bg-pink-400",
    logo: "/icons/unstop.png",
  },
  hackerearth: {
    label: "HackerEarth",
    badge: "text-emerald-400",
    dot: "bg-emerald-400",
    logo: "/icons/hackerearth.png",
  },
};

function getPlatformKey(platformName: string) {
  return String(platformName || "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function getPlatform(platformName: string) {
  const safePlatformName = platformName || "Platform";
  const key = getPlatformKey(safePlatformName);

  return (
    PLATFORM_META[key] ?? {
      label: safePlatformName,
      badge: "text-purple-400",
      dot: "bg-purple-400",
      logo: "/icons/default.png",
    }
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDuration(seconds: number) {
  const safeSeconds = Math.max(0, Number(seconds) || 0);
  const totalHours = Math.floor(safeSeconds / 3600);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = Math.floor((safeSeconds % 3600) / 60);

  if (days > 0 && hours > 0) return `${days}d ${hours}h`;
  if (days > 0) return `${days}d`;
  if (totalHours > 0 && minutes > 0) return `${totalHours}h ${minutes}m`;
  if (totalHours > 0) return `${totalHours}h`;
  return `${minutes}m`;
}

function formatDateTime(unix: number) {
  return new Date(unix * 1000).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function timeUntil(unix: number) {
  const diff = unix * 1000 - Date.now();
  if (diff <= 0) return "Started";

  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);

  if (d > 0) return `in ${d}d ${h}h`;
  if (h > 0) return `in ${h}h ${m}m`;
  return `in ${Math.max(m, 0)}m`;
}

function timeLeft(unix: number) {
  const diff = unix * 1000 - Date.now();
  if (diff <= 0) return "Ending soon";

  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);

  if (d > 0) return `${d}d ${h}h left`;
  if (h > 0) return `${h}h ${m}m left`;
  return `${Math.max(m, 0)}m left`;
}

function clampText(text: string, max = 110) {
  if (!text) return "";
  return text.length > max ? `${text.slice(0, max).trim()}...` : text;
}

function cleanDescription(text: string) {
  if (!text) return "";

  return text
    .replace(/#{1,6}\s*/g, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/__(.*?)__/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[(.*?)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function formatMode(mode?: string | null) {
  const value = mode?.trim();
  if (!value) return null;

  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function formatPrize(hackathon: Hackathon) {
  const prizePool = hackathon.prize_pool;

  if (
    prizePool !== null &&
    prizePool !== undefined &&
    String(prizePool).trim()
  ) {
    return String(prizePool).trim();
  }

  const rawAmount = hackathon.amount;

  if (
    rawAmount === null ||
    rawAmount === undefined ||
    String(rawAmount).trim() === ""
  ) {
    return null;
  }

  const numericAmount = Number(rawAmount);
  const currency = hackathon.currency?.trim().toUpperCase();

  if (Number.isFinite(numericAmount) && currency) {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }).format(numericAmount);
    } catch {
      return `${currency} ${numericAmount.toLocaleString("en-IN")}`;
    }
  }

  if (currency) return `${currency} ${String(rawAmount).trim()}`;
  return String(rawAmount).trim();
}

function getTagList(tags?: Hackathon["tags"]) {
  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }

  if (typeof tags === "string") {
    return tags
      .split(/[,|]/)
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeHackathon(item: ApiHackathon): Hackathon {
  return {
    id: item.id,
    name: item.name,
    platform: item.platform_name || "Unknown",
    platform_id: item.platform_id,
    url: item.url,
    start_time: item.start_time,
    end_time: item.end_time,
    duration: item.duration,
    description: item.description || "",
    created_at: item.created_at,
    hackathon_banner: item.banner || undefined,
    mode: item.mode,
    location: item.location,
    prize_pool: item.prize_pool,
    amount: item.amount,
    currency: item.currency,
    difficulty: item.difficulty,
    tags: item.tags,
    category_name: item.category_name,
    api_status: item.status,
  };
}

function isValidApiHackathon(item: ApiHackathon) {
  return Boolean(
    item &&
      typeof item.id === "number" &&
      item.name &&
      item.url &&
      typeof item.start_time === "number" &&
      typeof item.end_time === "number" &&
      typeof item.duration === "number" &&
      item.platform_name &&
      ["ongoing", "upcoming", "ended"].includes(item.status),
  );
}

function buildHackathonApiUrl(
  baseUrl: string,
  statusFilter: "upcoming" | "active",
  limit = 5,
) {
  const url = new URL(baseUrl, window.location.origin);

  url.searchParams.set("status_filter", statusFilter);
  url.searchParams.set("skip", "0");
  url.searchParams.set("limit", String(limit));

  return url.toString();
}

async function fetchHackathonPreview(
  baseUrl: string,
  statusFilter: "upcoming" | "active",
  signal: AbortSignal,
) {
  const url = buildHackathonApiUrl(baseUrl, statusFilter, 5);
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  return selectHackathonPreview(
    (await response.json()) as HackathonApiResponse,
    statusFilter,
  );
}

// Build-time snapshot (see src/lib/prerender.ts). Null when not prerendered.
function readHackathonPreviewSeed(
  statusFilter: "upcoming" | "active",
): Hackathon[] | null {
  const raw = getSeed(
    statusFilter === "active"
      ? "hackathons-home-live"
      : "hackathons-home-upcoming",
  );

  if (!raw) return null;

  try {
    return selectHackathonPreview(raw as HackathonApiResponse, statusFilter);
  } catch {
    return null;
  }
}

function selectHackathonPreview(
  json: HackathonApiResponse,
  statusFilter: "upcoming" | "active",
) {
  if (!json.success) {
    throw new Error(json.message || "Hackathon API returned success=false");
  }

  if (!Array.isArray(json.data)) {
    throw new Error("Hackathon API data is not an array");
  }

  const expectedStatus =
    statusFilter === "active" ? "ongoing" : "upcoming";

  return json.data
    .filter((item) => {
      if (!isValidApiHackathon(item)) {
        console.warn("[HackathonSection] Invalid hackathon skipped:", item);
        return false;
      }

      if (item.status !== expectedStatus) {
        console.warn(
          "[HackathonSection] Unexpected status skipped:",
          item.status,
          item,
        );
        return false;
      }

      return true;
    })
    .map(normalizeHackathon)
    .sort((a, b) =>
      statusFilter === "active"
        ? a.end_time - b.end_time
        : a.start_time - b.start_time,
    )
    .slice(0, 5);
}

// ─── Calendar + Share Helpers ─────────────────────────────────────────────────

const APP_DOWNLOAD_URL =
  "https://play.google.com/store/apps/details?id=com.miraidyo.contesthunt&pcampaignid=web_share";

const BRAND_PAGE_NAME = "Hackathon Calendar";

function toGoogleCalendarDate(unix: number) {
  return new Date(unix * 1000)
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}

function getGoogleCalendarUrl(hackathon: Hackathon) {
  const text = encodeURIComponent(hackathon.name);

  const dates = `${toGoogleCalendarDate(
    hackathon.start_time,
  )}/${toGoogleCalendarDate(hackathon.end_time)}`;

  const details = encodeURIComponent(
    `${cleanDescription(hackathon.description) || "Hackathon"}\n\nHackathon Link: ${
      hackathon.url
    }`,
  );

  const locationText =
    hackathon.location?.trim() ||
    `${getPlatform(hackathon.platform).label}${
      hackathon.mode ? ` · ${hackathon.mode}` : ""
    }`;

  const location = encodeURIComponent(locationText);

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}&location=${location}`;
}

async function shareHackathon(hackathon: Hackathon) {
  const meta = getPlatform(hackathon.platform);

  const pageUrl =
    typeof window !== "undefined" ? window.location.href : APP_DOWNLOAD_URL;

  const shareTitle = `${hackathon.name} on ${meta.label}`;

  const shareMessage = `Hey, check out this hackathon: ${hackathon.name}

Platform: ${meta.label}
Starts: ${formatDateTime(hackathon.start_time)}
Duration: ${formatDuration(hackathon.duration)}

I found it on ${BRAND_PAGE_NAME}. You can track upcoming coding Contests, Hackathons and Bug Bounties, visit their links, and add them to your calendar easily.

Download the app here:
${APP_DOWNLOAD_URL}

Explore more hackathons:
${pageUrl}`;

  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({
        title: shareTitle,
        text: shareMessage,
        url: pageUrl,
      });

      return;
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareMessage);
      window.alert("Hackathon share message copied to clipboard!");
      return;
    }

    window.alert("Sharing is not supported on this browser.");
  } catch (error) {
    console.error("[HackathonSection] Failed to share hackathon:", error);
  }
}

// ─── Action Icons ─────────────────────────────────────────────────────────────

function CalendarPlusIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M8 2v4M16 2v4M3.5 9.5h17M6.5 4.5h11A3 3 0 0 1 20.5 7.5v10A3 3 0 0 1 17.5 20.5h-11A3 3 0 0 1 3.5 17.5v-10A3 3 0 0 1 6.5 4.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 13v4M10 15h4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <path
        d="M14 5h5v5M19 5l-8 8"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 6H7.5A2.5 2.5 0 0 0 5 8.5v8A2.5 2.5 0 0 0 7.5 19h8A2.5 2.5 0 0 0 18 16.5V13"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle
        cx="18"
        cy="5"
        r="2.5"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <circle
        cx="6"
        cy="12"
        r="2.5"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <circle
        cx="18"
        cy="19"
        r="2.5"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <path
        d="M8.2 10.9L15.7 6.3"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8.2 13.1L15.7 17.7"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Lottie Panel ─────────────────────────────────────────────────────────────

function CatOnlyPanel() {
  return (
    <div className="relative flex min-h-[70vh] items-center justify-center overflow-hidden p-0 lg:min-h-[82vh]">
      <div className="relative z-10 h-[360px] w-full max-w-[360px] scale-x-[-1] sm:h-[420px] sm:max-w-[420px] lg:h-[520px] lg:max-w-[520px]">
        <DotLottieReact src={LOTTIE_SRC} loop autoplay />
      </div>
    </div>
  );
}

// ─── Banner + Platform Logo ───────────────────────────────────────────────────

function HackathonBanner({
  banner,
  fallbackLogo,
  alt,
}: {
  banner?: string;
  fallbackLogo: string;
  alt: string;
}) {
  const [imgError, setImgError] = useState(false);
  const [useContain, setUseContain] = useState(!banner);

  const imageSrc = !imgError && banner ? banner : fallbackLogo;

  function handleLoad(e: SyntheticEvent<HTMLImageElement>) {
    const img = e.currentTarget;
    const ratio = img.naturalWidth / img.naturalHeight;

    const shouldContain = !banner || imgError || ratio < 1.45 || ratio > 3.35;
    setUseContain(shouldContain);
  }

  function handleError() {
    setImgError(true);
    setUseContain(true);
  }

  return (
    <div
      className={`relative h-[140px] w-full overflow-hidden rounded-2xl border border-white/10 md:h-[150px] ${
        useContain ? "bg-white/[0.06]" : "bg-white/[0.04]"
      }`}
    >
      <img
        src={imageSrc}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
        className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.02] ${
          useContain ? "object-contain p-3" : "object-cover"
        }`}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
    </div>
  );
}

function PlatformMiniLogo({
  src,
  alt,
  dotClass,
}: {
  src: string;
  alt: string;
  dotClass: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]">
        <span className={`h-3 w-3 rounded-full ${dotClass}`} />
      </div>
    );
  }

  return (
    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.05] p-2">
      <img
        src={src}
        alt={alt}
        className="max-h-full max-w-full object-contain"
        onError={() => setImgError(true)}
      />
    </div>
  );
}

// ─── Hackathon Card ───────────────────────────────────────────────────────────

function HackathonListItem({
  hackathon,
  variant,
}: {
  hackathon: Hackathon;
  variant: HackathonCardVariant;
}) {
  // Countdowns and local-time formatting depend on the viewer's clock, so the
  // prerendered HTML (and the hydration render) use stable text instead.
  const hydrated = useHydrated();
  const meta = getPlatform(hackathon.platform);
  const googleCalendarUrl = getGoogleCalendarUrl(hackathon);

  const description = cleanDescription(hackathon.description);
  const modeLabel = formatMode(hackathon.mode);
  const location = hackathon.location?.trim() || null;

  const locationLabel =
    location &&
    !(hackathon.mode?.toLowerCase() === "online" &&
      location.toLowerCase() === "online")
      ? clampText(location, 52)
      : null;

  const prizeLabel = formatPrize(hackathon);
  const difficultyLabel = hackathon.difficulty?.trim() || null;
  const visibleTags = getTagList(hackathon.tags).slice(0, 2);

  const detailItems = [
    locationLabel ? `Location · ${locationLabel}` : null,
    prizeLabel ? `Prize · ${prizeLabel}` : null,
    difficultyLabel ? `Difficulty · ${difficultyLabel}` : null,
  ].filter((item): item is string => Boolean(item));

  const statusText = !hydrated
    ? variant === "live"
      ? "Live now"
      : "Upcoming"
    : variant === "live"
      ? `Ends in ${timeLeft(hackathon.end_time)}`
      : `Starts in ${timeUntil(hackathon.start_time).replace(/^in\s*/, "")}`;

  return (
    <article className="group block h-[480px] w-full min-w-0 rounded-2xl border border-white/10 bg-gradient-to-br from-white/[0.03] to-purple-950/20 p-4 no-underline transition-all duration-300 hover:-translate-y-1 hover:border-purple-500/40 hover:bg-white/[0.05] hover:shadow-[0_8px_32px_rgba(140,69,255,0.14)]">
      <div className="flex h-full flex-col">
        <HackathonBanner
          banner={hackathon.hackathon_banner}
          fallbackLogo={meta.logo}
          alt={hackathon.name}
        />

        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <PlatformMiniLogo
              src={meta.logo}
              alt={meta.label}
              dotClass={meta.dot}
            />

            <div className="min-w-0 flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
              <span
                className={`truncate text-[0.72rem] font-semibold uppercase tracking-[0.15em] ${meta.badge}`}
              >
                {meta.label}
              </span>
            </div>
          </div>

          {modeLabel ? (
            <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white/60">
              {modeLabel}
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex items-start justify-between gap-3">
          <h4 className="min-h-[3rem] min-w-0 flex-1 line-clamp-2 text-sm font-semibold leading-6 text-white transition-colors duration-200 group-hover:text-purple-300">
            {hackathon.name}
          </h4>

          <span className="mt-0.5 shrink-0 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-1 text-[0.65rem] font-bold tracking-widest text-purple-400">
            {statusText}
          </span>
        </div>

        <p className="mt-2 min-h-[2.5rem] line-clamp-2 text-xs leading-5 text-white/45">
          {description ? clampText(description) : "\u00A0"}
        </p>

        {(detailItems.length > 0 || visibleTags.length > 0) && (
          <div className="mt-2 text-[0.68rem] leading-5 text-white/40">
            {detailItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {detailItems.map((item, index) => (
                  <span
                    key={item}
                    className="inline-flex min-w-0 items-center gap-2"
                  >
                    {index > 0 && <span className="text-white/20">•</span>}
                    <span className="max-w-full truncate">{item}</span>
                  </span>
                ))}
              </div>
            )}

            {visibleTags.length > 0 && (
              <div className="mt-0.5 truncate text-white/35">
                Tags · {visibleTags.join(" · ")}
              </div>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-4 overflow-hidden pt-4 text-xs text-white/55">
          <span className="min-w-0 truncate">
            Starts ·{" "}
            {hydrated
              ? formatDateTime(hackathon.start_time)
              : formatIstDateTime(hackathon.start_time)}
          </span>

          <span className="ml-auto shrink-0 text-right">
            Duration · {formatDuration(hackathon.duration)}
          </span>
        </div>

        <div className="mt-4 flex w-full items-center justify-between gap-3 border-t border-white/10 pt-3">
          <a
            href={googleCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-center text-[0.7rem] font-semibold text-purple-300 no-underline transition-all duration-200 hover:bg-purple-500/15"
          >
            <CalendarPlusIcon />
            <span>Add Calendar</span>
          </a>

          <div className="ml-auto flex items-center justify-end gap-4">
            <a
              href={hackathon.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${hackathon.name}`}
              title="Visit hackathon"
              className="inline-flex items-center justify-center text-white/45 no-underline transition-all duration-200 hover:scale-110 hover:text-purple-300"
            >
              <ExternalLinkIcon />
            </a>

            <button
              type="button"
              onClick={() => shareHackathon(hackathon)}
              aria-label={`Share ${hackathon.name}`}
              title="Share hackathon"
              className="inline-flex items-center justify-center text-white/45 transition-all duration-200 hover:scale-110 hover:text-purple-300"
            >
              <ShareIcon />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

// ─── Hackathon Column ─────────────────────────────────────────────────────────

function HackathonColumn({
  title,
  items,
  variant,
}: {
  title: string;
  items: Hackathon[];
  variant: HackathonCardVariant;
}) {
  return (
    <div className="flex h-full w-full min-w-0 flex-col">
      <div className="mb-5 shrink-0 border-b border-white/[0.08] pb-4">
        {variant === "live" ? (
          <div className="flex items-center gap-3">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <h3 className="text-xl font-semibold text-white">{title}</h3>
          </div>
        ) : (
          <h3 className="text-xl font-semibold text-white">{title}</h3>
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-4">
        {items.length === 0 ? (
          <div className="py-10 text-sm text-white/35">
            No {variant} hackathons right now.
          </div>
        ) : (
          items.map((hackathon) => (
            <HackathonListItem
              key={hackathon.id}
              hackathon={hackathon}
              variant={variant}
            />
          ))
        )}
      </div>

      <div className="mt-auto shrink-0 pt-6">
        <Link
          to={HACKATHON_PAGE_HREF}
          onClick={() => window.scrollTo(0, 0)}
          className={`${BTN_TINT} w-full`}
        >
          See all {variant} hackathons
        </Link>
      </div>
    </div>
  );
}

// ─── Skeletons ────────────────────────────────────────────────────────────────

function ListSkeleton() {
  return (
    <div>
      <div className="mb-5 border-b border-white/10 pb-4">
        <div className="h-8 w-44 animate-pulse rounded bg-white/10" />
      </div>

      <div className="space-y-4">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-[480px] w-full min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <div className="h-[140px] w-full animate-pulse rounded-2xl bg-white/10 md:h-[150px]" />

            <div className="mt-4 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 animate-pulse rounded-xl bg-white/10" />
                <div className="h-3 w-24 animate-pulse rounded bg-white/10" />
              </div>

              <div className="h-7 w-20 animate-pulse rounded-full bg-white/10" />
            </div>

            <div className="mt-3 flex items-start justify-between gap-3">
              <div className="h-12 w-3/5 animate-pulse rounded bg-white/10" />
              <div className="h-8 w-28 animate-pulse rounded-full bg-white/10" />
            </div>

            <div className="mt-2 h-10 w-full animate-pulse rounded bg-white/10" />

            <div className="mt-auto pt-4">
              <div className="h-3 w-full animate-pulse rounded bg-white/10" />
            </div>

            <div className="mt-4 border-t border-white/10 pt-3">
              <div className="h-9 w-full animate-pulse rounded-2xl bg-white/10" />
            </div>
          </div>
        ))}
      </div>

      <div className="pt-6">
        <div className="h-11 w-full animate-pulse rounded-2xl bg-white/10" />
      </div>
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function HackathonSection() {
  const [seed] = useState(() => ({
    upcoming: readHackathonPreviewSeed("upcoming"),
    live: readHackathonPreviewSeed("active"),
  }));
  const [topUpcoming, setTopUpcoming] = useState<Hackathon[]>(
    seed.upcoming ?? [],
  );
  const [topLive, setTopLive] = useState<Hackathon[]>(seed.live ?? []);
  const [loading, setLoading] = useState(!seed.upcoming && !seed.live);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    consumeSeed("hackathons-home-upcoming");
    consumeSeed("hackathons-home-live");
    const controller = new AbortController();
    let isMounted = true;

    async function loadPreview() {
      try {
        const apiUrl = import.meta.env.VITE_HACKATHONS_API_URL;

        if (!apiUrl) {
          throw new Error("VITE_HACKATHONS_API_URL is not defined");
        }

        const [upcomingResult, liveResult] = await Promise.allSettled([
          fetchHackathonPreview(apiUrl, "upcoming", controller.signal),
          fetchHackathonPreview(apiUrl, "active", controller.signal),
        ]);

        if (!isMounted || controller.signal.aborted) return;

        // A failed refresh keeps the build-time snapshot on screen.
        const hadSeed = seed.upcoming !== null || seed.live !== null;

        const nextUpcoming =
          upcomingResult.status === "fulfilled"
            ? upcomingResult.value
            : (seed.upcoming ?? []);

        const nextLive =
          liveResult.status === "fulfilled"
            ? liveResult.value
            : (seed.live ?? []);

        setTopUpcoming(nextUpcoming);
        setTopLive(nextLive);

        if (
          upcomingResult.status === "rejected" &&
          liveResult.status === "rejected" &&
          !hadSeed
        ) {
          const upcomingReason = upcomingResult.reason;
          const liveReason = liveResult.reason;

          throw new Error(
            upcomingReason instanceof Error
              ? upcomingReason.message
              : liveReason instanceof Error
                ? liveReason.message
                : "Failed to fetch hackathons",
          );
        }

        if (upcomingResult.status === "rejected") {
          console.error(
            "[HackathonSection] Upcoming hackathons failed:",
            upcomingResult.reason,
          );
        }

        if (liveResult.status === "rejected") {
          console.error(
            "[HackathonSection] Live hackathons failed:",
            liveResult.reason,
          );
        }
      } catch (err: unknown) {
        if (!isMounted || controller.signal.aborted) return;

        console.error("[HackathonSection] Failed to fetch hackathons:", err);
        if (seed.upcoming === null && seed.live === null) {
          setError(
            err instanceof Error ? err.message : "Failed to fetch hackathons",
          );
        }
      } finally {
        if (isMounted && !controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPreview();

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [seed]);

  return (
    <section
      id="hackathons"
      aria-labelledby="home-hackathons-heading"
      className={SECTION_CLASS}
    >
      <div className={CONTAINER_CLASS}>
        <div className={SECTION_HEADER_CLASS}>
          <h2 id="home-hackathons-heading" className={H2_CLASS}>
            Upcoming and Live <span className="text-purple-500">Hackathons</span>
          </h2>
        </div>

        {loading ? (
          <div className="grid items-stretch gap-8 lg:min-h-[140vh] lg:grid-cols-3">
            <div>
              <div className="lg:sticky lg:top-24">
                <div className="h-[70vh] lg:h-[82vh]" />
              </div>
            </div>

            <ListSkeleton />
            <ListSkeleton />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-500/20 bg-red-500/10 px-6 py-10 text-center text-sm text-red-400">
            ⚠️ {error}
          </div>
        ) : (
          <div className="grid items-stretch gap-8 lg:min-h-[140vh] lg:grid-cols-3">
            <div>
              <div className="lg:sticky lg:top-24">
                <CatOnlyPanel />
              </div>
            </div>

            <HackathonColumn
              title="Upcoming Hackathons"
              items={topUpcoming}
              variant="upcoming"
            />

            <HackathonColumn
              title="Live Hackathons"
              items={topLive}
              variant="live"
            />
          </div>
        )}
      </div>
    </section>
  );
}
