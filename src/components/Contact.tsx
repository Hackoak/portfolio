import { useState } from "react";
import { site } from "../site.config";
import { has } from "../content";
import { copy } from "../lib/copy";
import "./contact.css";

/**
 * Contact, set like the source it came from: a serif heading with a small mono
 * note on the right and a dotted rule beneath, then one plain line, the address
 * as a large serif link, and a button that copies it (the icon turns into a
 * tick for two seconds).
 */
export function Contact() {
  const mail = site.socials.find((s) => s.kind === "email" && s.href);
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  if (!mail) return null;
  const address = mail.handle || mail.href.replace(/^mailto:/, "");
  const [user, domain] = address.split("@");

  return (
    <section id="contact" className="contact">
      <div className="col">
        <header className="sec-head">
          <h2>{site.headings.contact}</h2>
          <span className="sec-meta">inbox open</span>
        </header>
        <div className="sec-body">
          <p>Have a hard problem? Let&rsquo;s talk.</p>
          <div className="mail-row">
            <a className="mail-big" href={mail.href}>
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
          <p className="copy-note" role="status" aria-live="polite">
            {state === "done" ? "Copied" : state === "failed" ? "Couldn’t copy. Select the address instead." : ""}
          </p>
          {has.ama && (
            <a
              href="/ama"
              className="glass-nav mt-4 inline-flex h-9 items-center rounded-full border-[0.5px] border-gray-alpha-400 px-3.5 text-[13px] text-gray-1000 no-underline transition-transform duration-150 ease-out active:scale-[0.97]"
            >
              AMA / ask me anything
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
