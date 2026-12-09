import { Link } from "react-router-dom";
import { site } from "../site.config";
import { ama, amaRows } from "../content/ama";
import { Footer } from "../components/Footer";
import "../components/ama.css";

/** Ask me anything: intro, the terms in a table, and an email button. */
export function AmaPage() {
  const mail = site.socials.find((s) => s.kind === "email" && s.href);
  const href = mail ? `${mail.href}${mail.href.includes("?") ? "&" : "?"}subject=${encodeURIComponent(ama.subject)}` : undefined;
  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="col">
          <Link to="/" className="reveal inline-flex items-center gap-1.5 text-[13px] text-muted transition-opacity duration-150 hover:opacity-60">
            <span aria-hidden>←</span> Home
          </Link>
          <p className="ama-tag reveal">// {ama.title}</p>
          <div className="reveal ama-intro">
            {ama.intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {amaRows.length > 0 && (
            <table className="ama-table reveal">
              <tbody>
                {amaRows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td className={r.value ? "" : "draft"}>{r.value || (import.meta.env.DEV ? `✎ ${r.hint}` : "")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {href && (
            <a className="ama-cta reveal" href={href}>
              {ama.cta}
            </a>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
