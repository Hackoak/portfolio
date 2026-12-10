import { Link } from "react-router-dom";
import { site } from "../site.config";
import { ama, amaRows } from "../content/ama";
import { Footer } from "../components/Footer";
import "../components/ama.css";

/** A numbered section label: a small boxed number, a hatched chip, then the name. */
const Tag = ({ n, children }: { n: string; children: string }) => (
  <h2 className="ama-sec">
    <span className="idx">{n}</span>
    <span className="hatch" aria-hidden="true" />
    <span className="name">{children}</span>
  </h2>
);

/** Ask me anything: the intro, the terms, and the sections that explain how it works. */
export function AmaPage() {
  const mail = site.socials.find((s) => s.kind === "email" && s.href);
  const href = mail ? `${mail.href}${mail.href.includes("?") ? "&" : "?"}subject=${encodeURIComponent(ama.subject)}` : undefined;
  const cta = href && (
    <a className="ama-cta" href={href}>
      {ama.cta}
    </a>
  );
  return (
    <>
      <main id="main" className="pb-20 pt-24 sm:pt-20">
        <div className="col">
          <Link to="/" className="reveal inline-flex items-center gap-1.5 text-[13px] text-muted transition-opacity duration-150 hover:opacity-60">
            <span aria-hidden>←</span> Home
          </Link>
          <p className="ama-tag reveal">// {ama.title}</p>
          <div className="reveal ama-intro">
            <p>{ama.lead}</p>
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
                    <td className={r.value ? "" : "draft"}>{r.value || ((import.meta.env.DEV && site.drafts) ? `✎ ${r.hint}` : "")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <div className="reveal mt-7">{cta}</div>

          <section className="ama-block reveal">
            <Tag n="01">{ama.about.title}</Tag>
            <div className="ama-prose">
              {ama.about.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>

          <section className="ama-block reveal">
            <Tag n="02">{ama.topics.title}</Tag>
            <h3 className="ama-h3">{ama.topics.heading}</h3>
            <p className="ama-lede">{ama.topics.intro}</p>
            <ul className="ama-topics">
              {ama.topics.items.map((t) => (
                <li key={t.title}>
                  <strong>{t.title}</strong>
                  <span>{t.body}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="ama-block reveal">
            <Tag n="03">{ama.booking.title}</Tag>
            <ol className="ama-steps">
              {ama.booking.steps.map((s, i) => (
                <li key={s}>
                  <span className="n">{String(i + 1).padStart(2, "0")}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
          </section>

          <section className="ama-block reveal">
            <Tag n="04">{ama.policy.title}</Tag>
            <div className="ama-prose">
              <p>{ama.policy.body}</p>
            </div>
          </section>

          <div className="reveal mt-9">{cta}</div>
        </div>
      </main>
      <Footer />
    </>
  );
}
