import { Link } from "react-router-dom";
import { CONTACT_EMAIL, FOCUS, PLAY_STORE_URL } from "./ui";

// Global footer, rendered by every page (including the 404 page).
// Only verified destinations: the canonical routes, /about, /privacy, the
// Play Store listing and the support e-mail. There is no Terms page (owner
// decision pending, see CONTENT-004) and no verified Miraidyo website, so
// "Powered by Miraidyo" is plain text.

const DISCOVER = [
  { label: "Home", to: "/" },
  { label: "Coding Contests", to: "/contests" },
  { label: "Hackathons", to: "/hackathons" },
  { label: "Bug Bounties", to: "/bug-bounties" },
];

const COMPANY = [
  { label: "About ContestHunt", to: "/about" },
  { label: "Contact us", to: "/about#contact" },
  { label: "Privacy", to: "/privacy" },
];

const LINK_CLASS = `inline-flex min-h-10 items-center rounded text-sm text-white/55 transition-colors duration-200 hover:text-purple-300 ${FOCUS}`;
const HEADING_CLASS = "text-xs font-medium uppercase tracking-[0.18em] text-white/35";

function scrollTop() {
  window.scrollTo(0, 0);
}

const Footer = () => {
  return (
    <footer className="w-full border-t border-white/[0.06] bg-[#020202] px-5 font-rubik sm:px-8 lg:px-10">
      <div className="mx-auto w-full max-w-7xl">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 md:grid-cols-12 md:gap-8 md:py-16">
          {/* Brand */}
          <div className="col-span-2 md:col-span-6 lg:col-span-5">
            <Link to="/" onClick={scrollTop} className={`-ml-1 inline-flex min-h-11 items-center gap-2.5 rounded-lg px-1 ${FOCUS}`}>
              <img src="/white contest-hunt.png" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
              <span className="text-lg font-semibold tracking-tight text-white">
                Contest<span className="text-purple-500">Hunt</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-white/50">
              Discover coding contests and hackathons. Find your next challenge.
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className={`mt-4 inline-flex min-h-10 items-center rounded text-sm text-white/60 transition-colors duration-200 hover:text-purple-300 ${FOCUS}`}
            >
              {CONTACT_EMAIL}
            </a>
            <p className="mt-2 text-xs text-white/40">
              On the web and{" "}
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded text-white/60 underline decoration-white/20 underline-offset-4 transition-colors hover:text-purple-300 hover:decoration-purple-400 ${FOCUS}`}
              >
                Android
              </a>
              <span className="text-white/25"> · </span>iOS coming soon
            </p>
          </div>

          {/* Discover */}
          <nav aria-label="Discover" className="md:col-span-3 lg:col-start-7">
            <p className={HEADING_CLASS}>Discover</p>
            <ul className="mt-3">
              {DISCOVER.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} onClick={scrollTop} className={LINK_CLASS}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company and support */}
          <nav aria-label="Company" className="md:col-span-3 lg:col-start-10">
            <p className={HEADING_CLASS}>Company</p>
            <ul className="mt-3">
              {COMPANY.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={LINK_CLASS}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Signature */}
        <div className="flex flex-col gap-3 border-t border-white/[0.06] py-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} ContestHunt
            <span className="text-white/20"> · </span>
            contesthunt.in
          </p>
          <p className="tracking-wide">
            <span className="text-white/60">
              Made in <span className="text-purple-400">India</span>.
            </span>{" "}
            <span className="text-white/60">
              Powered by <span className="font-medium text-purple-400">Miraidyo</span>.
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
