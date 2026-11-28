import { renderToString } from "react-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { StaticRouter } from "react-router-dom";

import { AppRoutes } from "./App";
import { setServerSnapshot, type Snapshot } from "./lib/prerender";

// Build-time only. Used by scripts/prerender.mjs; never shipped to the browser.
export function render(url: string, snapshot: Snapshot): string {
  setServerSnapshot(snapshot);
  try {
    return renderToString(
      <HelmetProvider>
        <StaticRouter location={url}>
          <AppRoutes />
        </StaticRouter>
      </HelmetProvider>,
    );
  } finally {
    setServerSnapshot(null);
  }
}

// Build-time helpers for scripts/prerender.mjs, so route generation, slugs and
// indexation rules come from the same TypeScript the browser uses.
export { buildSiteData } from "./lib/siteData";
export { STATIC_PAGES } from "./lib/seoPages";
