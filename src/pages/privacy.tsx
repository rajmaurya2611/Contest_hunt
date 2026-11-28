import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import Footer from "../components/homepage/footer";
import HeaderComponent from "../components/homepage/header";
import {
  BODY_TEXT_CLASS,
  CONTACT_EMAIL,
  CONTENT_H2_CLASS,
  EYEBROW_CLASS,
  PAGE_H1_CLASS,
  PAGE_SHELL_CLASS,
  PLAY_STORE_URL,
  TEXT_LINK_CLASS,
} from "../components/homepage/ui";

const LAST_UPDATED = "28 November 2026";

// CONTENT-004. A factual notice describing what the website code does today
// (reviewed against src/, index.html and package.json on 2026-11-28). It makes
// no claims about legal compliance, retention periods or security measures,
// because none have been defined or reviewed. Update it whenever the website
// adds analytics, forms, cookies, storage or third-party services.
const SECTIONS: { id: string; title: string; body: ReactNode }[] = [
  {
    id: "no-accounts",
    title: "No accounts, no sign-up",
    body: (
      <>
        You can use the website without creating an account or giving us your name or e-mail. The website has no
        login, sets no cookies of its own and doesn't store anything in your browser's storage.
      </>
    ),
  },
  {
    id: "services",
    title: "Services the website uses",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong className="font-medium text-white/80">Hosting and page-view analytics.</strong> The site is hosted
          on Vercel and uses Vercel Web Analytics to count page visits.
        </li>
        <li>
          <strong className="font-medium text-white/80">Event data.</strong> Listing pages request contests and
          hackathons from ContestHunt's own event API. As with any web request, the server receives your IP address
          and browser details.
        </li>
        <li>
          <strong className="font-medium text-white/80">Fonts, images and animations.</strong> Fonts load from Google
          Fonts. Hackathon banner images load from the platforms that host them. Some pages use animation libraries
          that can load their runtime files from public content delivery networks.
        </li>
      </ul>
    ),
  },
  {
    id: "links",
    title: "Links to other sites",
    body: (
      <>
        Opening an event, adding it to Google Calendar or using a platform link takes you to another site, which has
        its own privacy policy. Sharing an event uses your device's share sheet or copies the link; nothing is sent to
        us.
      </>
    ),
  },
  {
    id: "email",
    title: "When you e-mail us",
    body: (
      <>
        Contact links open your own e-mail app. If you write to us, we receive your e-mail address and whatever you
        include in the message.
      </>
    ),
  },
  {
    id: "app",
    title: "The Android app",
    body: (
      <>
        The app's data practices are declared by the developer in the Data safety section of its{" "}
        <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={TEXT_LINK_CLASS}>
          Google Play listing
        </a>
        . This notice covers the website.
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <>
      <HeaderComponent />
      <main className={PAGE_SHELL_CLASS}>
        <article aria-labelledby="privacy-heading" className="mx-auto max-w-3xl">
          <p className={EYEBROW_CLASS}>Privacy</p>
          <h1 id="privacy-heading" className={`${PAGE_H1_CLASS} mt-4`}>
            How the website <span className="text-purple-500">handles data</span>
          </h1>
          <p className={`${BODY_TEXT_CLASS} mt-6 text-base`}>
            ContestHunt is a listing website. It doesn't ask for personal information, and this page explains the few
            things that happen when you visit.
          </p>
          <p className="mt-3 text-xs text-white/40">Last updated {LAST_UPDATED}</p>

          {SECTIONS.map((section) => (
            <section key={section.id} aria-labelledby={`privacy-${section.id}`} className="mt-12">
              <h2 id={`privacy-${section.id}`} className={CONTENT_H2_CLASS}>
                {section.title}
              </h2>
              <div className={`${BODY_TEXT_CLASS} mt-4`}>{section.body}</div>
            </section>
          ))}

          <section aria-labelledby="privacy-contact" className="mt-12 border-t border-white/[0.08] pt-10">
            <h2 id="privacy-contact" className={CONTENT_H2_CLASS}>
              Questions
            </h2>
            <p className={`${BODY_TEXT_CLASS} mt-4`}>
              Write to{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className={TEXT_LINK_CLASS}>
                {CONTACT_EMAIL}
              </a>
              . More about who runs ContestHunt is on the <Link to="/about" className={TEXT_LINK_CLASS}>About page</Link>.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
