import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

import Footer from "../components/homepage/footer";
import HeaderComponent from "../components/homepage/header";
import {
  BODY_TEXT_CLASS,
  BTN_TINT,
  CONTACT_EMAIL,
  CONTENT_H2_CLASS,
  EYEBROW_CLASS,
  PAGE_H1_CLASS,
  PAGE_SHELL_CLASS,
  PLAY_STORE_URL,
  TEXT_LINK_CLASS,
} from "../components/homepage/ui";

// CONTENT-004. Every statement is verified against the codebase or the
// public Google Play listing (developer "MiraiDyo", support e-mail
// mail.miraidyo@gmail.com, India). No team size, funding, user numbers or
// partnerships are stated because none are verified.
export default function AboutPage() {
  const { hash } = useLocation();

  // Footer "Contact us" links to /about#contact; the router does not scroll
  // to hashes on client-side navigation.
  useEffect(() => {
    if (hash === "#contact") document.getElementById("contact")?.scrollIntoView();
  }, [hash]);

  return (
    <>
      <HeaderComponent />
      <main className={PAGE_SHELL_CLASS}>
        <article aria-labelledby="about-heading" className="mx-auto max-w-3xl">
          <p className={EYEBROW_CLASS}>About</p>
          <h1 id="about-heading" className={`${PAGE_H1_CLASS} mt-4`}>
            About <span className="text-purple-500">ContestHunt</span>
          </h1>
          <p className={`${BODY_TEXT_CLASS} mt-6 text-base`}>
            ContestHunt puts coding contests and hackathons from different platforms in one place, so you can see
            what's coming up and what's running without checking every site. It's made in India by Miraidyo.
          </p>

          <section aria-labelledby="about-what-heading" className="mt-14">
            <h2 id="about-what-heading" className={CONTENT_H2_CLASS}>
              What you can do
            </h2>
            <ul className="mt-4 space-y-3 text-[0.9375rem] leading-7 text-white/60">
              <li>
                Browse <Link to="/contests" className={TEXT_LINK_CLASS}>upcoming and live coding contests</Link> and{" "}
                <Link to="/hackathons" className={TEXT_LINK_CLASS}>hackathons</Link> on the web, with search, platform
                filters and a calendar.
              </li>
              <li>
                Use the{" "}
                <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={TEXT_LINK_CLASS}>
                  Android app
                </a>{" "}
                to set reminders for events and manage notifications. An iOS version is coming soon.
              </li>
              <li>Open any event on its original platform to register and take part.</li>
            </ul>
          </section>

          <section aria-labelledby="about-data-heading" className="mt-14">
            <h2 id="about-data-heading" className={CONTENT_H2_CLASS}>
              Where the listings come from
            </h2>
            <p className={`${BODY_TEXT_CLASS} mt-4`}>
              Every listing is an event published on another platform, such as Codeforces, LeetCode, AtCoder,
              Devfolio or Unstop. ContestHunt shows its name, dates and the details the platform provides, and links
              to the original page. We don't run these events or handle registrations, and ContestHunt isn't
              affiliated with the platforms it lists. If dates or rules differ, the organiser's page is correct.
            </p>
          </section>

          <section aria-labelledby="about-who-heading" className="mt-14">
            <h2 id="about-who-heading" className={CONTENT_H2_CLASS}>
              Who makes ContestHunt
            </h2>
            <p className={`${BODY_TEXT_CLASS} mt-4`}>
              ContestHunt is built and run by Miraidyo in India. The Android app is published on Google Play under the
              developer name MiraiDyo.
            </p>
          </section>

          <section
            id="contact"
            aria-labelledby="about-contact-heading"
            className="mt-14 scroll-mt-24 border-t border-white/[0.08] pt-10"
          >
            <h2 id="about-contact-heading" className={CONTENT_H2_CLASS}>
              Contact us
            </h2>
            <p className={`${BODY_TEXT_CLASS} mt-4`}>
              Found a wrong date, a broken link or a bug? Want a platform added? Write to us and include the event or
              page link if you can.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`} className={`${BTN_TINT} mt-6`}>
              {CONTACT_EMAIL}
            </a>
            <p className="mt-6 text-sm text-white/45">
              Read how the website handles data in our <Link to="/privacy" className={TEXT_LINK_CLASS}>privacy notice</Link>.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
