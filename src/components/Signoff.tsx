import { useState } from "react";
import "./about.css";

/** The little status line at the end of About; the dot cycles through what's going on. */
const STATES = ["~ shipping...", "~ debugging...", "~ deploying...", "~ training...", "~ caffeinated..."];

export function Signoff() {
  const [i, setI] = useState(0);
  return (
    <div className="signoff reveal">
      <span aria-live="polite">{STATES[i]}</span>
      <button type="button" className="dotbtn" aria-label="Change status" onClick={() => setI((n) => (n + 1) % STATES.length)} />
    </div>
  );
}
