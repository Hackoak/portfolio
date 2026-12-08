import type { ReactNode } from "react";

/** One block in the home page's content column: heading, then whatever it holds. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="border-t border-gray-alpha-300 py-10">
      <h2 className="mb-5 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{title}</h2>
      {children}
    </section>
  );
}
