import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { site } from "../../site.config";
import { copy } from "../../lib/copy";
import { sounds, type Sound } from "./sounds";
import { TypewriterSkin } from "./skin";
import "./write.css";

const ROLES = ["Recruiter", "Hiring manager", "Developer", "Something else"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const SOUND_KEY = "hari.typewriterSound";
const LINE = 36; // the bell rings when a line reaches this many characters

type Phase = "type" | "fold" | "env" | "seal" | "fly" | "done";
type Field = "msg" | "name" | "email" | "company";

const wait = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

/** The site's light or dark theme, kept in step with <html data-theme>. */
const useSiteDark = () =>
  useSyncExternalStore(
    (f) => {
      const mo = new MutationObserver(f);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      return () => mo.disconnect();
    },
    () => document.documentElement.dataset.theme === "dark",
    () => false,
  );

/** Open the Write to me letter from anywhere (a button, the ⌘K menu, a link). */
export const openWrite = () => window.dispatchEvent(new Event("open-write"));

/**
 * Write to me: a letter on a typewriter. Type on your keyboard or click the
 * keys; each strike clicks, and the bell rings at the end of a line. "Fold and
 * send" folds the page, seals it in an envelope and sends it off, then opens
 * your mail app with the letter ready to send (the site has no server, so the
 * email itself goes from your own mail app). The machine's look lives in
 * skin.tsx.
 */
export function WriteToMe() {
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<Phase>("type");
  const [text, setText] = useState({ msg: "", name: "", email: "", company: "" });
  const [role, setRole] = useState("");
  const [error, setError] = useState("");
  const [pressed, setPressed] = useState<string | null>(null);
  const [oneShot, setOneShot] = useState(false);
  const [column, setColumn] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [bells, setBells] = useState(0);
  const [sound, setSound] = useState(() => {
    try {
      return localStorage.getItem(SOUND_KEY) !== "off";
    } catch {
      return true;
    }
  });
  const [fit, setFit] = useState(0.86);
  const siteDark = useSiteDark();
  const keysTheme = site.typewriter.matchDarkMode && siteDark ? "darkmatter" : site.typewriter.theme;
  const [copied, setCopied] = useState(false);
  const refs = { msg: useRef<HTMLTextAreaElement>(null), name: useRef<HTMLInputElement>(null), email: useRef<HTMLInputElement>(null), company: useRef<HTMLInputElement>(null) };
  const field = useRef<Field>("msg");
  const stage = useRef<HTMLDivElement>(null);
  const from = useRef<HTMLElement | null>(null);
  const soundOn = useRef(sound);
  soundOn.current = sound;
  const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const mail = site.socials.find((s) => s.kind === "email" && s.href);
  const to = mail ? mail.handle || mail.href.replace(/^mailto:/, "") : "";
  const first = site.nameStrong || site.name.split(" ")[0];
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

  const play = useCallback((s: Sound) => {
    if (soundOn.current) sounds[s]();
  }, []);

  const show = useCallback(() => {
    from.current = document.activeElement as HTMLElement | null;
    setText({ msg: "", name: "", email: "", company: "" });
    setRole("");
    setError("");
    setPhase("type");
    setCopied(false);
    setOpen(true);
  }, []);
  const close = useCallback(() => {
    setOpen(false);
    from.current?.focus?.();
  }, []);

  /* Opened from a button, the ⌘K menu, or a #write link. */
  useEffect(() => {
    window.addEventListener("open-write", show);
    if (location.hash === "#write") show();
    return () => window.removeEventListener("open-write", show);
  }, [show]);

  /* Scale the machine to the window. */
  useLayoutEffect(() => {
    if (!open) return;
    const f = () => setFit(Math.min(0.9, (window.innerHeight - 40) / 860, (window.innerWidth - 32) / 700));
    f();
    window.addEventListener("resize", f);
    return () => window.removeEventListener("resize", f);
  }, [open]);

  /* Lock the page, focus the message, close on Escape. */
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => refs.msg.current?.focus(), reduce ? 0 : 500);
    play("ret");
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const press = (name: string, ms = 110) => {
    setPressed(name);
    window.setTimeout(() => setPressed((p) => (p === name ? null : p)), ms);
  };
  const strike = (name: string) => {
    press(name);
    if (name.length === 1 || name === "SPACE") setStrikes((n) => n + 1);
    play(name === "SPACE" ? "space" : name === "BACK" ? "back" : name === "RETURN" ? "ret" : "key");
  };

  /* where the caret is along its line, for the carriage */
  const track = (el: HTMLTextAreaElement | HTMLInputElement | null) => {
    if (!el) return;
    const before = el.value.slice(0, el.selectionStart ?? el.value.length);
    setColumn(before.length - (before.lastIndexOf("\n") + 1));
  };
  /* capitals at the start of the letter or a sentence, or for one letter after shift */
  const field0 = refs[field.current]?.current;
  const before0 = field0 ? field0.value.slice(0, field0.selectionStart ?? field0.value.length) : "";
  const autoCap = field.current === "msg" ? before0.trim() === "" || /[.!?]\s+$|\n\s*$/.test(before0) : before0 === "" && field.current === "name";
  const shift = oneShot || autoCap;

  const set = (f: Field, v: string) => {
    setText((t) => ({ ...t, [f]: v }));
    if (error) setError("");
  };

  /* A physical key: light the matching key, make the sound, ring the bell at the end of a line. */
  const onKeyDown = (f: Field) => (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Enter" && f !== "msg") {
      e.preventDefault();
      strike("RETURN");
      const order: Field[] = ["msg", "name", "email", "company"];
      refs[order[Math.min(order.length - 1, order.indexOf(f) + 1)]].current?.focus();
      return;
    }
    const name = e.key === "Enter" ? "RETURN" : e.key === "Backspace" ? "BACK" : e.key === " " ? "SPACE" : e.key === "Shift" ? "SHIFT" : e.key.length === 1 ? e.key.toUpperCase() : "";
    if (!name) return;
    strike(name);
    if (f === "msg" && name.length === 1) {
      const el = refs.msg.current;
      const line = el ? el.value.slice(0, el.selectionStart ?? 0).split("\n").pop()!.length + 1 : 0;
      if (line === LINE) window.setTimeout(() => (play("bell"), setBells((n) => n + 1)), 50);
    }
  };

  /* A clicked key: put the character into whichever field is active. */
  const onScreenKey = (name: string) => {
    if (phase !== "type") return;
    const el = refs[field.current].current;
    if (!el) return;
    el.focus();
    const v = el.value;
    const a = el.selectionStart ?? v.length;
    const b = el.selectionEnd ?? v.length;
    let next = v, caret = a;
    if (name === "BACK") {
      if (a !== b) next = v.slice(0, a) + v.slice(b);
      else if (a > 0) (next = v.slice(0, a - 1) + v.slice(a)), (caret = a - 1);
    } else if (name === "RETURN") {
      if (field.current === "msg") (next = `${v.slice(0, a)}\n${v.slice(b)}`), (caret = a + 1);
      else {
        strike("RETURN");
        const order: Field[] = ["msg", "name", "email", "company"];
        refs[order[Math.min(order.length - 1, order.indexOf(field.current) + 1)]].current?.focus();
        return;
      }
    } else if (name === "SHIFT") {
      setOneShot((v) => !v);
      return strike(name);
    } else if (name === "NUM") return strike(name);
    else {
      const ch = name === "SPACE" ? " " : shift ? name : name.toLowerCase();
      if (oneShot && name.length === 1) setOneShot(false);
      (next = v.slice(0, a) + ch + v.slice(b)), (caret = a + ch.length);
    }
    strike(name);
    set(field.current, next);
    requestAnimationFrame(() => {
      el.setSelectionRange(caret, caret);
      track(el);
    });
  };

  const send = async () => {
    if (phase !== "type") return;
    if (!text.msg.trim()) return setError("Write a few words first.");
    if (!text.name.trim() || !EMAIL.test(text.email.trim())) return setError("Add your name and an email I can reply to.");
    const body = [
      text.msg.trim(),
      "",
      role ? `I'm a: ${role}` : "",
      `Name: ${text.name.trim()}`,
      `Email: ${text.email.trim()}`,
      text.company.trim() ? `Company: ${text.company.trim()}` : "",
    ]
      .filter((l, i, a) => l || (i > 0 && a[i - 1]))
      .join("\n");
    const href = `mailto:${to}?subject=${encodeURIComponent(`Hello from ${text.name.trim()}`)}&body=${encodeURIComponent(body)}`;
    const k = reduce ? 0.25 : 1;
    setPhase("fold");
    play("fold");
    await wait(900 * k);
    setPhase("env");
    await wait(700 * k);
    setPhase("seal");
    play("seal");
    await wait(600 * k);
    setPhase("fly");
    play("whoosh");
    await wait(800 * k);
    setPhase("done");
    window.location.href = href;
  };

  if (!site.effects.writeToMe || !mail || !open) return null;
  const letter = (
    <div className="twletter">
      <p className="date">{today}</p>
      <p className="dear">Dear {first},</p>
      <textarea
        ref={refs.msg}
        value={text.msg}
        rows={4}
        maxLength={1200}
        placeholder="Write your message here…"
        aria-label="Message"
        onFocus={(e) => {
          field.current = "msg";
          track(e.currentTarget);
        }}
        onChange={(e) => {
          set("msg", e.target.value);
          track(e.target);
        }}
        onSelect={(e) => track(e.currentTarget)}
        onKeyDown={onKeyDown("msg")}
        spellCheck={false}
      />
      <fieldset className="roles">
        <legend>I’m a</legend>
        {ROLES.map((r) => (
          <button key={r} type="button" aria-pressed={role === r} onClick={() => (play("key"), setRole(role === r ? "" : r))}>
            [{role === r ? "x" : " "}] {r}
          </button>
        ))}
      </fieldset>
      <p className="best">Best,</p>
      {(["name", "email", "company"] as const).map((f) => (
        <label key={f} className="line">
          <span>{f === "name" ? "Name" : f === "email" ? "Email" : "Company"}</span>
          <input
            ref={refs[f]}
            value={text[f]}
            type={f === "email" ? "email" : "text"}
            maxLength={120}
            placeholder={f === "name" ? "Your name" : f === "email" ? "you@company.com" : "optional"}
            autoComplete={f === "name" ? "name" : f === "email" ? "email" : "organization"}
            onFocus={(e) => {
              field.current = f;
              track(e.currentTarget);
            }}
            onChange={(e) => {
              set(f, e.target.value);
              track(e.target);
            }}
            onKeyDown={onKeyDown(f)}
            spellCheck={false}
          />
        </label>
      ))}
    </div>
  );

  return (
    <div className="twoverlay" role="dialog" aria-modal="true" aria-label={`Write to ${first}`} data-phase={phase}>
      <div className="twbar">
        <button
          type="button"
          aria-label={sound ? "Turn typewriter sound off" : "Turn typewriter sound on"}
          aria-pressed={sound}
          onClick={() => {
            const next = !sound;
            setSound(next);
            try {
              localStorage.setItem(SOUND_KEY, next ? "on" : "off");
            } catch {
              /* no storage */
            }
            if (next) sounds.key();
          }}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 10v4h3l5 4V6L7 10z" />
            {sound ? <path d="M16 9.5a4 4 0 0 1 0 5M18.5 7a7.5 7.5 0 0 1 0 10" /> : <path d="m16 10 5 5m0-5-5 5" />}
          </svg>
        </button>
        <button type="button" aria-label="Close" onClick={close}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div ref={stage} className="twstage" style={{ transform: `scale(${fit})` }}>
        <div className="twmachine">
          <TypewriterSkin theme={keysTheme} look={site.typewriter} pressed={pressed} shift={shift} column={column} strike={strikes} bell={bells} onKey={onScreenKey}>
            {letter}
          </TypewriterSkin>
        </div>
        {/* the envelope the folded letter slides into */}
        <div className="twenv" aria-hidden="true">
          <span className="back" />
          <span className="flap" />
          <span className="seal" />
        </div>
      </div>

      <div className="twfoot">
        {phase === "done" ? (
          <>
            <p>Your mail app should open with the letter ready. If it didn’t, copy my address.</p>
            <button
              type="button"
              className="twgo"
              onClick={async () => {
                setCopied(await copy(to));
              }}
            >
              {copied ? "Copied" : "Copy address"}
            </button>
          </>
        ) : (
          <>
            <p role={error ? "alert" : undefined} className={error ? "err" : ""}>
              {error || "Type with your keyboard, or click the keys."}
            </p>
            <button type="button" className="twgo" onClick={send} disabled={phase !== "type"}>
              Fold and send
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 3 3 10.5l6.5 2.5L12 20z" />
                <path d="m9.5 13 5-5" />
              </svg>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
