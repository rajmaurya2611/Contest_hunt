"use client";

import { useState } from "react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
import { BTN_SOLID, CONTAINER_CLASS, H2_CLASS, SECTION_CLASS } from "./ui";

const CONTACT_EMAIL = "mail.miraidyo@gmail.com";
const SEND_LOTTIE_SRC = "/animations/Gibli Tribute.lottie";

export default function ContactUs() {
  const [message, setMessage] = useState("");

  const handleSendMessage = () => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage) return;

    const subject = encodeURIComponent("Message from ContestHunt Website");
    const body = encodeURIComponent(trimmedMessage);

    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <section
      aria-labelledby="home-contact-heading"
      className={`${SECTION_CLASS} overflow-hidden`}
    >
      <div className={CONTAINER_CLASS}>
        <div className="mx-auto mb-10 max-w-2xl text-center md:mb-12">
          <h2 id="home-contact-heading" className={H2_CLASS}>
            Want to tell us{" "}
            <span className="text-purple-500">something?</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/50 md:text-base">
            Found a bug, want a platform added, or have feedback for
            ContestHunt? Write to us directly.
          </p>

          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="mt-4 inline-flex min-h-8 items-center break-all rounded text-sm font-medium text-purple-400 no-underline transition-colors duration-200 hover:text-purple-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400"
          >
            {CONTACT_EMAIL}
          </a>
        </div>

        <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
          <div className="flex justify-center lg:justify-start">
            <div className="w-full max-w-[360px] md:h-[320px] md:max-w-[460px]">
              <DotLottieReact src={SEND_LOTTIE_SRC} loop autoplay />
            </div>
          </div>

          <div className="w-full">
            <textarea
              id="footer-message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={7}
              aria-label="Your message"
              placeholder="Type your message and send this opens your mail app with the message prefilled."
              className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4 text-sm leading-6 text-white outline-none transition-colors duration-200 placeholder:text-white/30 focus:border-purple-400/60 focus-visible:ring-2 focus-visible:ring-purple-400/30"
            />

            <button
              type="button"
              onClick={handleSendMessage}
              disabled={!message.trim()}
              className={`${BTN_SOLID} mt-3 w-full disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-[#8C45FF]`}
            >
              Send Message
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}