import { useState } from "react";
import { site } from "../site.config";
import { copy } from "../lib/copy";
import "./contact.css";

/**
 * Contact: one plain line, the address as a big link, and a button that copies
 * it (the icon morphs to a tick for two seconds).
 */
export function Contact() {
  const mail = site.socials.find((s) => s.kind === "email" && s.href);
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  if (!mail) return null;
  const address = mail.handle || mail.href.replace(/^mailto:/, "");
  const [user, domain] = address.split("@");

  return (
    <section id="contact" className="py-9">
      <div className="col">
        <h2 className="mb-4 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{site.headings.contact}</h2>
        <p className="reveal text-[14px] leading-[1.65] text-gray-900">Have a hard problem? Let&rsquo;s talk.</p>
        <div className="reveal mailrow">
          <a className="mailbig" href={mail.href}>
            {user}
            <wbr />@{domain}
          </a>
          <button
            type="button"
            className="copybtn"
            data-state={state}
            aria-label={state === "done" ? "Email address copied" : "Copy email address"}
            onClick={async () => {
              setState((await copy(address)) ? "done" : "failed");
              window.setTimeout(() => setState("idle"), 2000);
            }}
          >
            <svg className="i-copy" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="9" y="9" width="11" height="11" rx="2.5" />
              <path d="M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15" />
            </svg>
            <svg className="i-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
          </button>
        </div>
        <p className="mt-2 min-h-[18px] text-[12px] text-gray-700" role="status" aria-live="polite">
          {state === "done" ? "Copied" : state === "failed" ? "Couldn’t copy. Select the address instead." : ""}
        </p>
      </div>
    </section>
  );
}
