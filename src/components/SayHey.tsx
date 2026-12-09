import { site } from "../site.config";

/**
 * "Say hey": a blue pill that opens a mail with a greeting already in the
 * subject. On hover the chat bubble swaps for a waving hand.
 */
export function SayHey() {
  const mail = site.socials.find((x) => x.kind === "email" && x.href);
  if (!mail) return null;
  const sep = mail.href.includes("?") ? "&" : "?";
  const href = `${mail.href}${sep}subject=${encodeURIComponent(`Hey ${site.nameStrong}`)}`;
  return (
    <a href={href} className="sayhey">
      <span className="ico" aria-hidden="true">
        <svg className="a" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h9A1.5 1.5 0 0 1 16 5.5v6a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3h0A1.5 1.5 0 0 1 4 11.5z" />
        </svg>
        <svg className="b" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 10V5.2a1 1 0 0 1 2 0V9m0-4.3a1 1 0 0 1 2 0V9m0-3.3a1 1 0 0 1 2 0V10m0-2.2a1 1 0 0 1 2 0v3.7A5 5 0 0 1 10 16.5a5 5 0 0 1-4-2L4 11.6a1 1 0 0 1 1.6-1.2L7 12" />
        </svg>
      </span>
      Say hey
    </a>
  );
}
