import type { ReactNode } from "react";

/** One block of the home page: heading, then whatever it holds. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="py-9">
      <div className="col">
        <h2 className="mb-5 text-[16px] font-medium leading-[1.2] tracking-[-0.015em] text-gray-1000">{title}</h2>
        {children}
      </div>
    </section>
  );
}
