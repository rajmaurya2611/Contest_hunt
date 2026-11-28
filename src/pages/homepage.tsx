import HeaderComponent from "../components/homepage/header";
import LandingComponent from "../components/homepage/landingComponent";
import AppShowcase from "../components/homepage/appShowcase";
import HowItWorks from "../components/homepage/howItWorks";
import WebDiscovery from "../components/homepage/webDiscovery";
import PlatformCoveredMarquee from "../components/homepage/platforms";
import ClosingCta from "../components/homepage/closingCta";
import Footer from "../components/homepage/footer";
import { useReveal } from "../components/homepage/useReveal";

// Homepage story (top to bottom):
// 1. Hero: the promise (H1), web + app actions, desktop character.
// 2. App showcase: the real Android app.
// 3. How it works: discover, keep track, take part.
// 4. Web discovery: doorways to /contests, /hackathons, /bug-bounties.
// 5. Platforms: where the listings come from.
// 6. Closing CTA: get the app or start browsing.
// Event feeds, "Our Impact" stats and the full contact form are no longer on
// the homepage; their component files are kept (see docs/design-system).
export default function Homepage() {
  useReveal();
  return (
    <>
      <HeaderComponent />
      <main>
        <LandingComponent />
        <AppShowcase />
        <HowItWorks />
        <WebDiscovery />
        <PlatformCoveredMarquee />
        <ClosingCta />
      </main>
      <Footer />
    </>
  );
}
