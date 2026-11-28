import { useState } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";

import Homepage from "./pages/homepage";
import ContestSection from "./pages/contests";
import HackathonSection from "./pages/hackathons";
import BugBountySection from "./pages/bugbounty";
import NotFoundPage from "./pages/notfound";
import AboutPage from "./pages/about";
import PrivacyPage from "./pages/privacy";
import PlatformPage from "./pages/platformPage";
import EventPage from "./pages/eventPage";
import { getBuildData } from "./lib/prerender";

import SEO from "./components/SEO";

import { Analytics } from "@vercel/analytics/react";

// Routes shared by the browser app and the build-time prerender
// (src/entry-server.tsx), so both render the same tree.
//
// Public route architecture (ARCH-001, docs/architecture/PROJECT_ARCHITECTURE.md §4):
//   /contests/:platformSlug                 platform landing page (SEO-013)
//   /contests/:platformSlug/:eventSlug      event page, eventSlug = {id}-{slug} (SEO-014)
//   (same for /hackathons)
// Only paths generated at build time exist as files; anything else is served
// dist/404.html with HTTP 404 by the host.
export function AppRoutes() {
  const location = useLocation();
  // dist/404.html is prerendered for "/404" but served for many URLs. On the
  // first render of that document, show the not-found page whatever the URL
  // (matching the prerendered markup); later client navigation routes normally.
  const [notFoundPath] = useState(() =>
    getBuildData("not-found") === true ? location.pathname : null,
  );
  if (notFoundPath !== null && notFoundPath === location.pathname) {
    return (
      <>
        <NotFoundPage />
        <Analytics />
      </>
    );
  }

  return (
    <>
      {/* Dynamic SEO metadata for each route */}
      <SEO />

      <Routes>
        <Route
          path="/"
          caseSensitive
          element={<Homepage />}
        />

        <Route
          path="/contests"
          caseSensitive
          element={<ContestSection />}
        />

        <Route
          path="/hackathons"
          caseSensitive
          element={<HackathonSection />}
        />

        <Route
          path="/bug-bounties"
          caseSensitive
          element={<BugBountySection />}
        />

        <Route path="/about" caseSensitive element={<AboutPage />} />
        <Route path="/privacy" caseSensitive element={<PrivacyPage />} />

        <Route path="/contests/:platformSlug" caseSensitive element={<PlatformPage type="contests" />} />
        <Route path="/contests/:platformSlug/:eventSlug" caseSensitive element={<EventPage type="contests" />} />
        <Route path="/hackathons/:platformSlug" caseSensitive element={<PlatformPage type="hackathons" />} />
        <Route path="/hackathons/:platformSlug/:eventSlug" caseSensitive element={<EventPage type="hackathons" />} />

        {/* Any other URL: prerendered to dist/404.html and served with HTTP 404 */}
        <Route
          path="*"
          element={<NotFoundPage />}
        />
      </Routes>

      <Analytics />
    </>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <Router>
        <AppRoutes />
      </Router>
    </HelmetProvider>
  );
}
