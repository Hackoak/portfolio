import { useState } from "react";
import { copy } from "../lib/copy";

/** One click to take the address with you, without opening a mail app. */
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");

  return (
    <button
      type="button"
      onClick={async () => {
        setState((await copy(email)) ? "done" : "failed");
        window.setTimeout(() => setState("idle"), 2000);
      }}
      className="glass-nav mt-4 inline-flex h-9 items-center rounded-full border-[0.5px] border-gray-alpha-400 px-3.5 text-[13px] text-gray-1000 transition-transform duration-150 ease-out active:scale-[0.97]"
    >
      <span aria-live="polite" key={state} className="route-fade">
        {state === "done" ? "Copied" : state === "failed" ? "Couldn't copy, select it above" : "Copy email"}
      </span>
    </button>
  );
}
