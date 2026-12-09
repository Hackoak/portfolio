export type AmaRow = {
  label: string;
  /** Leave empty until you have decided it: it shows a prompt on your computer and is left out when published. */
  value: string;
  /** What to write here, shown only on your computer. */
  hint: string;
};

/**
 * The AMA ("ask me anything") page: a short intro, the terms in a table, and a
 * button that emails you. Nothing is charged or booked on the site; the button
 * just opens a pre-written email. With no terms filled in, the page and its
 * links are left out of the published site.
 */
export const ama = {
  title: "AMA",
  intro: [
    "Got a question about building apps, backends or AI features? Ask me directly.",
    "I can look at an idea, an architecture or a stuck problem with you, and say what I would do next.",
  ],
  rows: [
    { label: "Duration", value: "", hint: "how long a session lasts, e.g. 45 minutes" },
    { label: "Price", value: "", hint: "what it costs, or Free" },
    { label: "Format", value: "", hint: "where it happens, e.g. Google Meet" },
    { label: "Notice", value: "", hint: "how far ahead to ask, e.g. 24 hours" },
    { label: "Booking window", value: "", hint: "how far out you take bookings, e.g. Next 30 days" },
  ] as AmaRow[],
  cta: "Book a call",
  /** The subject line the email starts with. */
  subject: "AMA",
};

export const amaRows = ama.rows.filter((r) => r.value || import.meta.env.DEV);
