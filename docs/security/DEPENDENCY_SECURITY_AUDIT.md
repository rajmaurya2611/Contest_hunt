# ContestHunt — Dependency Security Audit

**Audit date:** 28 November 2026
**Scope:** `package.json` / `package-lock.json` (npm 11.12.1, Node 24.15.0). Frontend only; the remote API backend is out of scope.
**Method:** `npm audit` (full and `--omit=dev`, text and JSON), `npm ls` / `npm explain`-style path tracing, review of how each affected package is used in `src/` and `scripts/prerender.mjs`, incremental remediation with `npm install <pkg>@<range>` / `npm update <pkg>`, then `npm ci` + build + lint + prerender-output comparison.

> Result: `npm audit` and `npm audit --omit=dev` both report **0 vulnerabilities** after the changes below. This is a point-in-time result; new advisories are published continuously (see §8).

---

## 1. Summary

| Severity | Initial (all) | Initial (production deps only) | Final (all) | Final (production deps only) |
|---|---:|---:|---:|---:|
| Critical | 0 | 0 | 0 | 0 |
| High | 14 | 2 | 0 | 0 |
| Moderate | 4 | 0 | 0 | 0 |
| Low | 2 | 0 | 0 | 0 |
| **Total** | **20** | **2** | **0** | **0** |

* Both production-scope findings were `react-router` / `react-router-dom` (high).
* The other 18 were development/build-time only (Vite toolchain, PostCSS/Tailwind, ESLint, typescript-eslint).
* Every finding had a non-major fix inside the existing semver ranges. No major upgrade, `npm audit fix`, `--force`, or `overrides` was used. The lockfile was updated in place, not regenerated. The package manager is unchanged.

---

## 2. Initial findings and dependency paths

"Prod" means the package is in the `dependencies` closure (`npm audit --omit=dev`). Everything else is `devDependencies`-only.

| # | Package (installed) | Sev. | Advisories (representative) | Path / introduced by | Scope | Fixed in |
|---|---|---|---|---|---|---|
| 1 | `react-router` 7.6.3 | High | 13 advisories: open redirects (GHSA-2w69-qvjg-hvjx, -9jcx-v3wj-wh4m, -wrjc-x8rr-h8h6, -2j2x-hqr9-3h42), XSS (GHSA-3cgp-3xvw-98x8, -8v8x-cx79-35w7, -f22v-gfqf-p8f3), turbo-stream constructor invocation / RCE (GHSA-49rj-9fvp-4h2h, -337j-9hxr-rhxg), DoS (-8x6r-g9mw-2r78, -rxv8-25v2-qmq8, -chx6-hx7r-mcp5), CSRF in actions (-h5cw-625j-3rxh) | `react-router-dom` → `react-router` | **Prod** | 7.18.7 |
| 2 | `react-router-dom` 7.6.3 | High | (via `react-router`) | direct | **Prod** | 7.18.7 |
| 3 | `vite` 7.0.0 | High | 12 advisories, all dev-server or `server.fs` related: `server.fs.deny` / `fs.allow` bypasses (GHSA-g4jq-h2w9-997c, -jqfw-vq24-v9c3, -93m4-6634-74q7, -rq7h-c2jc-7f22, -fx2h-pf6j-xcff), dev-server WebSocket file read (-p9ff-h696-f583), optimized-deps `.map` traversal (-4w7w-66w2-5vf9), cross-origin script execution via custom middleware (-9jrq-w75r-8gcw), bundled `launch-editor` advisories | direct | Dev | 7.3.8 |
| 4 | `rollup` 4.44.1 | High | Arbitrary file write via path traversal (GHSA-mw96-cpmx-2vgc) | `vite` → `rollup` | Dev (build) | 4.68.9 |
| 5 | `postcss` 8.5.6 | High | XSS via unescaped `</style>` on stringify (GHSA-qx2v-qp2m-jg93); arbitrary `.map` read via `sourceMappingURL` (GHSA-6g55-p6wh-862q, -fxqj-2cmp, -r28c-9q8g-f849) | direct; also `vite`, `autoprefixer`, `tailwindcss` | Dev (build) | 8.5.34 |
| 6 | `nanoid` 3.3.11 | High | Infinite loop on negative/zero size, integer overflow (GHSA-28wg-ghj8-5hjv, -2v37-7h3g-55p8, -xwg4-73v4-xw9w) | `postcss` → `nanoid` | Dev | 3.3.20 |
| 7 | `source-map-js` 1.2.1 | High | Event-loop DoS via source-map section offsets (GHSA-68fv-2mgg-jv7q) | `postcss` → `source-map-js` | Dev | 1.2.4 |
| 8 | `picomatch` 2.3.1 / 4.0.2 | High | POSIX class method injection; extglob ReDoS (GHSA-3v7f-55p6-f55p, -c2c7-rcm5-vvqj) | `tailwindcss` → `micromatch`/`chokidar`; `vite` → `tinyglobby`/`fdir` | Dev | 2.3.2 / 4.0.7 |
| 9 | `browserslist` 4.25.1 | High | Unbounded cache growth; crash/prototype write via `browserslist-stats.json` (GHSA-c83g-rgw3-j3cx, -73wf-gq98-2v4g) | `autoprefixer`, `@vitejs/plugin-react` → `@babel/core` | Dev | 4.29.6 |
| 10 | `flatted` 3.3.3 | High | Unbounded recursion DoS; prototype pollution in `parse()` (GHSA-25h7-pfq9-p65f, -rf6f-7fwh-wjgh) | `eslint` → `file-entry-cache` → `flat-cache` | Dev | 3.4.4 |
| 11 | `js-yaml` 4.1.0 | High | Prototype pollution in merge `<<`; several quadratic-CPU DoS (GHSA-mh29-5h37-fv8m, -h67p-54hq-rp68, -52cp-r559-cp3m, -5p4m-2wfm-xmqj, -2883-xcg3-v3hh) | `eslint` → `@eslint/eslintrc` | Dev | 4.3.2 |
| 12 | `minimatch` 3.1.2 / 9.0.5 | High | Several ReDoS / amplification issues (GHSA-3ppc-4f35-3m26, -7r86-cg39-jmmj, -23c5-xmqv-rm74, -g3hv-75wg-m249) | `eslint`, `@eslint/*`; `typescript-eslint` → `typescript-estree`; `tailwindcss` → `sucrase` → `glob` | Dev | 3.1.5 / 11.0.9 (see §3, group 3) |
| 13 | `brace-expansion` 1.1.12 / 2.0.2 | High | Multiple DoS: zero-step sequence, exponential expansion, unbounded memory, stack exhaustion (GHSA-f886-m6hf-6m8v, -3jxr-9vmj-r5cp, -mh99-v99m-4gvg, -rgw5-rvv9-x895, -q2hr-2g5m-vwhr, -qhr7-859c-m2p7, -6j4f-fj2g-mc7p) | via `minimatch` (all paths above) | Dev | 1.1.22 / 2.1.8 / 5.1.0 |
| 14 | `glob` 10.4.5 | High | CLI command injection via `-c`; AbortSignal bypass (GHSA-5j98-mcp5-4vw2, -3g3m-2fjr-6pw4) | `tailwindcss` → `sucrase` → `glob` | Dev | removed (sucrase 3.35.1 uses `tinyglobby`) |
| 15 | `postcss-selector-parser` 6.1.2 | Moderate | Uncontrolled AST recursion DoS; quadratic selector parsing (GHSA-w9m9-85wc-3x92, -rj75-hqrm-r3gf) | `tailwindcss`, `postcss-nested` | Dev | 6.1.6 |
| 16 | `yaml` 2.8.0 | Moderate | Stack overflow on deeply nested collections (GHSA-48c2-rrv3-qjmp) | `tailwindcss` → `postcss-load-config`; optional peer of `vite` | Dev | 2.9.1 |
| 17 | `ajv` 6.12.6 | Moderate | ReDoS with `$data` option (GHSA-2g4f-4pwh-qvx6) | `eslint`, `@eslint/eslintrc` | Dev | 6.15.0 |
| 18 | `@humanfs/node` 0.16.6 | Moderate | Recursive copy follows symlinks outside source tree (GHSA-p498-v437-472g) | `eslint` | Dev | 0.16.8 |
| 19 | `@babel/core` 7.28.0 | Low | Arbitrary file read via `sourceMappingURL` comment (GHSA-4x5r-pxfx-6jf8) | `@vitejs/plugin-react` | Dev (build) | 7.29.16 |
| 20 | `@eslint/plugin-kit` 0.3.3 | Low | ReDoS in `ConfigCommentParser` (GHSA-xffm-g5w8-qvg7) | `eslint` | Dev | 0.3.5 |

`npm audit` lists `brace-expansion`, `glob`, `minimatch` etc. once per package, so the table has 20 rows to match the 20 reported counts. The advisory column is a summary taken from the `npm audit` output; the full list is reproducible with `npm audit`.

---

## 3. Remediation applied

Each group was applied separately, followed by `npm audit`, and finally `npm ci` + build.

### Group 1 — React Router (the only production-scope finding)

* **Change:** `react-router-dom` `^7.6.3` → `^7.18.7` (resolved 7.6.3 → 7.18.7; `react-router` follows it). Same major (7.x), so no API migration. Side effects in the lockfile: `cookie` 1.0.2 → 1.1.1 and `set-cookie-parser` 2.7.1 → 2.7.3 (both are `react-router` dependencies). `react-router-dom@7.18.7` requires `react >=18`, `node >=20`.
* **Result:** `npm audit --omit=dev` → 0.

### Group 2 — Vite / PostCSS build toolchain

* **Change:** `vite` `^7.0.0` → `^7.3.8`, `postcss` `^8.5.6` → `^8.5.34`. Then `npm update rollup nanoid source-map-js picomatch` to pick up fixes within the ranges already declared by `vite`/`postcss` (no `package.json` edit needed). Also moved by the update: `esbuild` 0.25.5 → 0.28.2, `fdir`, `tinyglobby`.
* **Note:** `vite@7.3.8` requires Node `^20.19.0 || >=22.12.0`. See §7 (Vercel Node version).
* **Result:** 12 findings left, all dev-only.

### Group 3 — ESLint / Babel / Tailwind transitive dependencies

* **Change (within existing ranges):** `npm update @babel/core @eslint/plugin-kit @humanfs/node ajv brace-expansion browserslist flatted glob js-yaml minimatch postcss-selector-parser yaml` and later `npm update sucrase`. This cleared everything except a `minimatch` ≥7 / `glob` chain that came from two places:
  * `typescript-eslint` → `@typescript-eslint/typescript-estree@8.35.1` pinned `minimatch ^9.0.4`, and `minimatch@9.x` has no release at or above the patched `11.0.1` for the `GHSA-g3hv-75wg-m249` range (`>=7.0.0 <11.0.1`).
  * `tailwindcss` → `sucrase@3.35.0` → `glob@10`.
* **Change (direct dependency, minor):** `typescript-eslint` `^8.34.1` → `^8.74.0`. Its `typescript-estree` uses `minimatch ^11.0.1`. Peer ranges still accept this project's `eslint@9` and `typescript@5.8` (`typescript >=4.8.4 <6.1.0`). Node engine `^18.18 || ^20.9 || >=21.1` is satisfied.
* **`sucrase`** 3.35.0 → 3.35.1 (patch, inside Tailwind's `^3.35.0`): drops its `glob` dependency in favour of `tinyglobby`, which removes the vulnerable `glob@10` chain entirely.
* **Result:** `npm audit` → 0.

### Package changes (direct dependencies)

| Package | Previous | Updated | Reason |
|---|---|---|---|
| `react-router-dom` | ^7.6.3 (7.6.3) | ^7.18.7 (7.18.7) | 13 `react-router` advisories (production scope) |
| `vite` | ^7.0.0 (7.0.0) | ^7.3.8 (7.3.8) | 12 dev-server / `server.fs` advisories |
| `postcss` | ^8.5.6 (8.5.6) | ^8.5.34 (8.5.34) | XSS and sourcemap file-read advisories |
| `typescript-eslint` | ^8.34.1 (8.35.1) | ^8.74.0 (8.74.0) | Remaining `minimatch` DoS via `typescript-estree` |

### Notable transitive changes (lockfile only; no `package.json` change)

`rollup` 4.44.1 → 4.68.9, `esbuild` 0.25.5 → 0.28.2, `nanoid` 3.3.11 → 3.3.20, `source-map-js` 1.2.1 → 1.2.4, `picomatch` 2.3.1 → 2.3.2 and 4.0.2 → 4.0.7, `browserslist` 4.25.1 → 4.29.6, `@babel/*` 7.28.x → 7.29.x, `flatted` 3.3.3 → 3.4.4, `js-yaml` 4.1.0 → 4.3.2, `minimatch` 3.1.2 → 3.1.5, 9.0.5 → 11.0.9, `brace-expansion` 1.1.12 → 1.1.22, 2.0.2 → 5.1.0, `ajv` 6.12.6 → 6.15.0, `yaml` 2.8.0 → 2.9.1, `postcss-selector-parser` 6.1.2 → 6.1.6, `@humanfs/node` 0.16.6 → 0.16.8, `@eslint/plugin-kit` 0.3.3 → 0.3.5, `sucrase` 3.35.0 → 3.35.1, `cookie` 1.0.2 → 1.1.1, `set-cookie-parser` 2.7.1 → 2.7.3. Removed (no longer needed): `glob@10`, `jackspeak`, `path-scurry`, `@isaacs/cliui` and their helper packages. 165 lockfile entries changed in total; 54 of those are optional platform binaries of `esbuild`/`rollup`, which are only installed on matching platforms.

Not used: `npm audit fix`, `--force`, `overrides`, package replacement, lockfile regeneration.

---

## 4. Exposure assessment (what actually mattered for ContestHunt)

ContestHunt ships a static site: Vite builds a client bundle, `scripts/prerender.mjs` renders HTML at build time, and Vercel serves the static files. There is no Node server in production, no `vite dev` server in production, and no server-side use of React Router (no loaders/actions, no framework mode, no RSC).

**Production scope: `react-router` (fixed).**
`src/` uses declarative-mode APIs only: `BrowserRouter`, `Routes`/`Route`, `Link`, `useLocation`, `useParams`, `useNavigate`, and `StaticRouter` in `src/entry-server.tsx` (build-time). Many of the 13 advisories target features the project does not use (turbo-stream / single-fetch / `__manifest` / actions / `deserializeErrors` / SSR hydration of data routers). The ones that apply to declarative `Link`/`navigate` and `StaticRouter` output (open-redirect variants, ScrollRestoration XSS) are plausible but low likelihood here: the one `navigate()` call (`src/pages/eventPage.tsx:67`) only receives `canonicalPath`, taken from the project's own prerendered JSON, not from user input. This is an assessment based on advisory titles and code usage; the individual advisory conditions were not exhaustively reproduced. Regardless of exposure, a same-major fix existed and has been applied, so the residual question is moot.

**Development / build scope.**
* *Vite dev-server advisories* (`server.fs`, WebSocket file read, `.map` traversal): only reachable while someone runs `npm run dev` (or `vite preview`) on a machine that an attacker can reach or lure a browser from. Not in production. Developer machines and any shared dev/CI host are the realistic exposure, so they were fixed rather than accepted.
* *Build-time parsers* (`postcss` sourcemap read, `@babel/core` sourcemap read, `rollup` path traversal/write, `picomatch`/`minimatch`/`brace-expansion`/`glob` ReDoS, `js-yaml`/`yaml`/`flatted`/`ajv` DoS): these operate on files in this repository and its npm dependencies. Exploitation needs attacker-controlled input to reach the build (for example a malicious dependency or a hostile PR in CI). Impact is mostly build DoS or local file disclosure into build artefacts. The prerender step does read remote API JSON, but that data is rendered by React, not passed to these parsers.
* *`glob` CLI command injection*: the `glob` CLI is never invoked by this project; it was only a library dependency of `sucrase`.

Nothing in this audit was found to be actively exploitable in the deployed site. The build environment (CI, developer laptops) still benefits from the patches, which is why dev-only findings were remediated.

---

## 5. Verification

Baseline (before changes) and final results use the same live API; page counts therefore match each other, though not the 239-page figure from the earlier SEO verification (the API catalogue changed: 37 contests and 197 hackathons today).

| Check | Baseline | Final |
|---|---|---|
| `npm ci` | success | success, `found 0 vulnerabilities` (334 packages) |
| `npm run build` (`tsc -b` + `vite build` + prerender) | exit 0 | exit 0 |
| Prerender summary | 249 pages (52 indexable, 197 noindex), 234 event pages (38 indexable), 244 JSON files, `404.html`, sitemap 52 URLs | identical |
| `npx eslint .` | 0 errors, 4 warnings | 0 errors, same 4 `react-hooks/exhaustive-deps` warnings (`contests.tsx` ×2, `hackathons.tsx` ×2) |
| `npm ls --all` | — | no invalid/missing/extraneous packages |
| `dist/sitemap.xml`, `dist/robots.txt` | — | byte-identical to baseline |
| All 251 HTML + 244 JSON outputs vs baseline | — | identical after normalising the bundle hash, the `builtAt` build timestamp and the API response `timestamp` field |
| Key pages' `<title>`, canonical, robots meta | — | unchanged (indexable pages: canonical, no robots tag; event pages and `/bug-bounties`: `noindex, follow`; `404.html`: `noindex`) |
| Bundle | 1,071.50 kB JS (265.06 kB gzip), 51.85 kB CSS | 1,073.68 kB JS, new hash; same single-chunk layout and the same pre-existing chunk-size warning |

Browser smoke test (headless Chromium against the production `dist/` served with a minimal static server that mimics Vercel's 404 fallback): `/`, `/contests`, `/hackathons`, `/contests/codeforces`, an AtCoder event page, a Devfolio event page and an unknown path (HTTP 404, "Page not found" page). Each rendered its H1, title and robots/canonical state as expected. Client-side navigation by clicking `Link`s (`/` → `/contests` → `/hackathons`) worked without a full reload and with zero uncaught exceptions.

Console errors observed were environmental only: `/_vercel/insights/script.js` 404 (Vercel Analytics script exists only on Vercel), and a CORS rejection from the Render API for `http://127.0.0.1:5199` (the API allows its own configured origins). Neither is related to the dependency changes. Real-origin behaviour of the live API should be confirmed on a Vercel preview deployment.

---

## 6. Remaining vulnerabilities

**None reported by `npm audit` (all and `--omit=dev`): 0 critical, 0 high, 0 moderate, 0 low.**
No finding was suppressed, ignored, or overridden.

---

## 7. Residual risks and notes

1. **Node version requirement.** `vite@7.3.8` requires Node `^20.19.0 || >=22.12.0` (`react-router-dom@7.18.7` requires Node ≥20). `package.json` has no `engines` field. Confirm the Vercel project (Settings → General → Node.js Version) and any CI use Node 20.19+/22.12+. The audit was run on Node 24.15.0.
2. **Outdated-but-not-vulnerable packages** were deliberately left alone (React 19.1.0, antd 5.26.3, Tailwind 3.4.17, `@vitejs/plugin-react` 4.6.0, etc.). `npm outdated` shows minor updates available for several; they are not security-driven and were out of scope. Major upgrades (Vite 8, ESLint 10, Tailwind 4, antd 6) were not needed and not attempted.
3. **`caniuse-lite` data is stale** (build prints "17 months old"). Run `npx update-browserslist-db@latest` at a convenient time; it only affects autoprefixer/browser-target data and is not a vulnerability.
4. **Exposure inference.** React Router exposure analysis (§4) is based on advisory titles and the project's API usage, not on exploit reproduction.
5. **Prerender trust boundary.** The build fetches data from the remote API and renders it. This is unrelated to npm audit, but it is why the build environment's dependencies matter: keep the prerender step running only with trusted env vars (`VITE_*_API_URL`).
6. **Lockfile scope.** The lockfile was updated by npm, not hand-edited. Reviewers should confirm the 165-entry change set above; the platform-specific `@esbuild/*` / `@rollup/*` optional binaries account for 54 of them.
7. **Operational file hygiene.** `.env` is git-ignored (verified in `.gitignore`); no secrets were read or recorded in this document. The workspace is not a git repository, so there is no history in this tree to review a diff against; a backup copy of the original `package.json`/`package-lock.json` was used for diffing during the audit.

---

## 8. Recommended future actions

* Add `npm audit --omit=dev --audit-level=high` as a blocking CI step, and a non-blocking full `npm audit` report.
* Enable Dependabot or Renovate (grouped weekly updates) so patch/minor security releases are proposed automatically; keep `npm ci` as the install command in CI and Vercel.
* Add an `engines` field (`"node": ">=20.19.0"` or the version Vercel uses) to make the Node requirement explicit.
* Re-run this audit before each release. Advisory databases change daily; a clean result today does not guarantee one next week.
* Plan a separate, tested upgrade for the next major versions (Vite 8, ESLint 10, Tailwind 4) only when there is a functional reason; they were intentionally not bundled into this security change.
* Consider moving `react-router-dom` to `react-router` imports (the supported package name in React Router 7) as a later, unrelated cleanup; not required for security.
