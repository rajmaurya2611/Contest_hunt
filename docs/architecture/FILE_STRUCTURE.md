# ContestHunt — File Structure

Excluded: `node_modules/`, `dist/`, and `package-lock.json` internals. The paths are relative to the repository root.

**Safe to modify independently?**
- ✅ Yes, with local impact only.
- ⚠️ Shared or sensitive; check its dependents first.
- 🔒 Config; change only deliberately.

## 1. Directory tree

```text
Contest_hunt-main/
├── .env                      🔒 local env values (gitignored; NEVER commit/copy values)
├── .gitignore
├── README.md                 Vite template text (not project docs)
├── eslint.config.js          🔒 ESLint 9 flat config
├── index.html                🔒 HTML shell, static <title>, #root
├── package.json              🔒 deps + scripts
├── package-lock.json
├── postcss.config.js         🔒 tailwindcss + autoprefixer (ESM)
├── tailwind.config.js        🔒 content globs, font-rubik (CommonJS module.exports)
├── tsconfig.json             🔒 references app + node configs
├── tsconfig.app.json         🔒 strict TS for src/
├── tsconfig.node.json        🔒 TS for vite.config.ts
├── vercel.json               🔒 empty `{}`; no rewrites (unknown paths get dist/404.html)
├── scripts/
│   └── prerender.mjs         ⚠️ post-build prerender (SEO-001)
├── vite.config.ts            🔒 plugins: [react()] only
├── public/                   served as-is at site root
│   ├── robots.txt            ⚠️ SEO
│   ├── contesthunt.png       brand logo (square)
│   ├── white contest-hunt.png  brand logo variant (filename has a space)
│   ├── vite.svg              template leftover
│   ├── *.riv                 Rive files: magic-cat, redigen_1 (used); frog, magic2-cat, redigen, redigen_2 (no reference found)
│   ├── animations/*.lottie   DotLottie files (see §4)
│   └── icons/*.png           platform logos (see §4)
└── src/
    ├── main.tsx              ⚠️ entry (hydrates prerendered HTML)
    ├── entry-server.tsx      ⚠️ SSR entry used only by scripts/prerender.mjs
    ├── App.tsx               ⚠️ providers + route table
    ├── App.css               unused (not imported)
    ├── index.css             ⚠️ Tailwind directives (global)
    ├── vite-env.d.ts         Vite client types
    ├── assets/
    │   ├── react.svg         template leftover
    │   └── Homepage/         images (Group *.png/webp, apps 1.png, coding 1.png, customer_review.png,
    │                         google-play-black.svg, google-play-white.svg, immersive 1.png, startup 1.png)
    ├── pages/                route-level composition (thin)
    │   ├── homepage.tsx
    │   ├── contests.tsx
    │   ├── hackathons.tsx
    │   ├── bugbounty.tsx     (noindex)
    │   ├── about.tsx         /about (operator, contact)
    │   ├── privacy.tsx       /privacy (website data notice)
    │   ├── platformPage.tsx  /{type}/{platform}
    │   ├── eventPage.tsx     /{type}/{platform}/{id}-{slug}
    │   └── notfound.tsx
    ├── lib/
    │   ├── prerender.ts      seeds + build data (getSeed / getBuildData)
    │   ├── events.ts         ⚠️ event model, slugs, status, quality gates (shared with the build)
    │   ├── platformProfiles.ts reviewed platform descriptions
    │   ├── siteData.ts       ⚠️ buildSiteData(): decides which platform/event pages exist
    │   ├── seoPages.ts       static-route titles/descriptions/noindex
    │   └── useBuildData.ts   client hooks for build data (/data/*.json fallback)
    └── components/
        ├── SEO.tsx           ⚠️ per-route <head>
        ├── Contests/contests.tsx       full contests feature (~1,500 lines)
        ├── Hackathons/hackathons.tsx   full hackathons feature (~1,500 lines)
        ├── Bugbounties/bugbounty.tsx   bug-bounty page empty state
        ├── shared/ListingGuide.tsx     listing-page lead + guide (contests, hackathons)
        ├── shared/eventUi.tsx          Breadcrumbs, StatusPill, EventRow, ShareButton
        └── homepage/                   homepage sections + shared Header/Footer
            ├── header.tsx    ⚠️ used by ALL pages
            ├── footer.tsx    ⚠️ used by ALL pages
            ├── landingComponent.tsx
            ├── Squares.tsx
            ├── contests.tsx
            ├── hackathons.tsx
            ├── platforms.tsx
            ├── bugbounty.tsx
            ├── contactus.tsx
            └── button.css
```

There are no `hooks/`, `context/`, `services/`, `api/`, `utils/`, `types/`, `layouts/`, or test directories. `src/lib/` holds framework-free logic and small hooks (since SEO-001 / ARCH-001). Homepage sections added in the 2026-11-28 redesign (`appShowcase`, `howItWorks`, `webDiscovery`, `closingCta`, `phoneFrame`, `icons`, `useReveal`, `ui.ts`) live in `components/homepage/`; `ui.ts` class recipes are shared site-wide.

## 2. Directory responsibilities

| Directory | Responsibility | Contents | Dependents | Add new code here? |
|---|---|---|---|---|
| `src/pages/` | One file per route; composes Header + section + Footer | TSX, default exports | `App.tsx` | ✅ New routes go here |
| `src/components/Contests/` | Entire contests listing feature | 1 TSX file | `pages/contests.tsx` | ✅ Contest-feature changes. Extract shared pieces rather than adding a third copy |
| `src/components/Hackathons/` | Entire hackathons listing feature | 1 TSX file | `pages/hackathons.tsx` | ✅ Hackathon-feature changes |
| `src/components/Bugbounties/` | Bug-bounty page section | 1 TSX file | `pages/bugbounty.tsx` | ✅ Real bug-bounty feature |
| `src/components/homepage/` | Homepage sections **and** the global Header/Footer | TSX + 1 CSS | `pages/*` | ⚠️ Homepage-only work. Header/Footer changes affect every page |
| `src/components/` (root) | Cross-cutting (`SEO.tsx`) | TSX | `App.tsx` | ✅ Good place for new shared/cross-cutting components |
| `src/assets/` | Bundled images (imported via JS) | png/webp/svg | homepage/header *(exact usage unverified)* | ✅ Images that need hashing |
| `public/` | Static files at fixed URLs | png, riv, lottie, txt, xml | Referenced by absolute path string (`/icons/...`) | ✅ Assets referenced by string path, SEO files |

## 3. Important files

| Path | Purpose | Main export(s) | Key dependencies | Related | Safe? |
|---|---|---|---|---|---|
| `src/main.tsx` | Mounts the app | — | react-dom/client, `./index.css`, `./App` | — | ⚠️ |
| `src/App.tsx` | Providers + route table + Analytics | `App` (default) | react-router-dom, react-helmet-async, @vercel/analytics, pages/*, SEO | all pages | ⚠️ Changes routing for everything |
| `src/components/SEO.tsx` | Title, description, and canonical per path (static map `seoPages`; `SITE = "https://contesthunt.in"`). Returns `null` for unknown paths | `SEO` (default) | react-helmet-async, `useLocation` | App.tsx | ⚠️ Update together with new routes |
| `src/pages/homepage.tsx` | Homepage composition | `Homepage` | homepage/* | `/` | ✅ |
| `src/pages/contests.tsx` | Contests page | `Contestpage` | Contests/contests, header, footer | `/contests` | ✅ |
| `src/pages/hackathons.tsx` | Hackathons page | `Contestpage` (misnamed) | Hackathons/hackathons, header, footer | `/hackathons` | ✅ |
| `src/pages/bugbounty.tsx` | Bug bounties page | `BugBountyPage` | Bugbounties/bugbounty, header, footer | `/bug-bounties` | ✅ |
| `src/pages/notfound.tsx` | Not-found page (noindex, links to valid sections) | `NotFoundPage` | header, footer | `*` → `dist/404.html` | ✅ |
| `src/components/Contests/contests.tsx` | Contest feed, calendar, filters, modal, pagination | `ContestSection` (default). Internal: `fetchContestPage`, `fetchCompleteContestCatalog`, `normalizeApiContest`, `ContestCard`, `ContestCalendar`, `CalendarPill`, `ContestDetailsModal`, `StatusDropdown`, `PlatformDropdown`, `SkeletonCard`, `CalendarSkeleton`, `createStrictLinkedWheelHandler`, `shareContest`, `PLATFORM_META` | `VITE_CONTESTS_API_URL`, `/icons/*` | `/contests` | ✅ Self-contained, but large; edit surgically |
| `src/components/Hackathons/hackathons.tsx` | Hackathon feed, calendar, filters, modal, pagination | `ContestSection` (default, misnamed). Internal: `fetchHackathonPage`, `fetchCompleteHackathonCatalog`, `normalizeContest`, `getContestStatus`, `ContestCard`, `HackathonBanner`, `PlatformMiniLogo`, `PlatformLogo`, `ContestCalendar`, `ContestDetailsModal`, `StatusDropdown`, `PlatformDropdown`, `shareHackathon`, `PLATFORM_META` | `VITE_HACKATHONS_API_URL` | `/hackathons` | ✅ Same caveats |
| `src/components/Bugbounties/bugbounty.tsx` | Empty-state message + Lottie | `BugBountySection` | dotlottie-react, `/animations/coding.lottie` | `/bug-bounties` | ✅ |
| `src/components/homepage/header.tsx` | Sticky nav (desktop links + mobile antd Drawer), logo. Local `navItems` list | `HeaderComponent` | react-router `Link`/`useLocation`, antd `Drawer`, `@ant-design/icons` | **all pages** | ⚠️ |
| `src/components/homepage/footer.tsx` | Copyright + "Team Miraidyo" | `Footer` | — | **all pages** | ⚠️ |
| `src/components/homepage/landingComponent.tsx` | Hero: Squares bg, Rive eyes (desktop), typewriter, Play Store link. Contains large commented-out older versions | `LandingComponent` | @rive-app/react-canvas, typewriter-effect, `Squares` | `/` | ✅ |
| `src/components/homepage/Squares.tsx` | Animated canvas grid background | `Squares` | — | landingComponent | ✅ |
| `src/components/homepage/contests.tsx` | Homepage contest preview (5 upcoming + 5 live), Rive cat | `ContestSection` | @rive-app/react-webgl2, `VITE_CONTESTS_API_URL` | `/` | ✅ |
| `src/components/homepage/hackathons.tsx` | Homepage hackathon preview, Lottie | `HackathonSection` | dotlottie-react, `VITE_HACKATHONS_API_URL` | `/` | ✅ |
| `src/components/homepage/platforms.tsx` | "Platforms Covered" marquee (17 external links) | `PlatformCoveredMarquee` | `/icons/*` | `/` | ✅ |
| `src/components/homepage/stats.tsx` | "Our Impact" counters (**hard-coded values**) | `ContestStats` | IntersectionObserver | `/` | ✅ |
| `src/components/homepage/bugbounty.tsx` | Homepage bug-bounty empty state (duplicate of `Bugbounties/`) | `BugBountySection` | dotlottie-react | `/` | ✅ |
| `src/components/homepage/contactus.tsx` | Message box → `mailto:` | `ContactUs` | dotlottie-react | `/` | ✅ |
| `src/components/homepage/button.css` | `.animated-button` styles | — | — | *(import site unverified)* | ✅ |
| `public/robots.txt` | Allows all + named search/AI bots; points to sitemap | — | — | SEO | ⚠️ |
| `dist/sitemap.xml` (generated) | Written by `scripts/prerender.mjs` from its `ROUTES` list | — | — | SEO | ✅ |
| `vercel.json` | Intentionally empty: no catch-all rewrite, so Vercel serves `404.html` with HTTP 404 | — | — | Deploy, 404 behaviour | 🔒 |

## 4. Static assets (`public/`)

| Asset | Referenced from |
|---|---|
| `icons/{atcoder,code360,codechef,codeforces,csacademy,geeksforgeeks,hackerearth,hackerrank,leetcode,nowcoder,topcoder,toph,yukicoder}.png` | `PLATFORM_META` in Contests/contests.tsx and homepage/contests.tsx; homepage/platforms.tsx |
| `icons/{devfolio,devpost,unstop,hackerearth}.png` | `PLATFORM_META` in Hackathons/hackathons.tsx and homepage/hackathons.tsx; platforms.tsx |
| `icons/replit.png` | platforms.tsx only |
| `icons/google.png`, `icons/requestplatform.png` | no reference found |
| `icons/default.png` | **referenced as a fallback but missing**. Errors are handled by `onError` |
| `magic-cat.riv` | homepage/contests.tsx (`RIVE_SRC`) |
| `redigen_1.riv` | landingComponent.tsx |
| `animations/coding.lottie` | Bugbounties/bugbounty.tsx, homepage/bugbounty.tsx |
| `animations/Gibli Tribute.lottie` | contactus.tsx |
| `animations/programming and website-purple.lottie` | homepage/hackathons.tsx |
| `animations/Programming Computer.lottie`, `Send Message.lottie`, `programming and website.lottie` | no reference found |
| `contesthunt.png`, `white contest-hunt.png` | brand logos. Header usage *(unverified)* |

**Adding or replacing assets:**
- Keep the existing filename to replace an asset in place. Every reference is a hard-coded string path.
- For new platform logos, add `public/icons/<key>.png`, where `<key>` is the lowercase alphanumeric platform name, and add an entry to the relevant `PLATFORM_META` map(s).
- Filenames with spaces work, but must be referenced exactly as written.
- Before renaming or deleting anything, grep `src/` for the path.
