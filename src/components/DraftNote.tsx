import type { ReactNode } from "react";

/** Frames a prompt so it can't be mistaken for finished content. Dev only. */
export function DraftNote({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-dashed border-gray-alpha-500 p-5 text-[13px] leading-[1.6] text-muted">
      {children}
    </div>
  );
}
