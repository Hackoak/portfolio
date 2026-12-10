import { site } from "../site.config";
export type AmaRow = {
  label: string;
  /** Leave empty to leave the row out of the published page (it shows as a prompt on your computer). */
  value: string;
  /** What to write here, shown only on your computer. */
  hint: string;
};

export type AmaTopic = { title: string; body: string };

/**
 * The AMA ("ask me anything") page, in the same sections as the source it
 * came from: an intro, the terms in a table, About me, Topics, Booking,
 * Rescheduling and refunds. Nothing is charged or booked on the site; the
 * button opens a pre-written email, and the booking steps describe that.
 *
 * The terms (price, duration, notice, the 24-hour rule) are the source's own
 * and are yours to change: edit them here before you publish.
 */
export const ama = {
  title: "AMA",
  lead: "Answers are getting cheaper. Judgment is getting more valuable.",
  intro: [
    "I’ve spent the last few years building apps, backends and AI features end to end, from the first screen to the store release.",
    "Tools are the easy part. I spend more time turning what I know into checks, patterns and habits that keep things from breaking.",
    "That gives me leverage. Judgment still decides what to build, what to skip, and where to go next.",
    "If you’re working through questions like that, let’s talk.",
  ],
  rows: [
    { label: "Duration", value: "60 minutes", hint: "how long a session lasts" },
    { label: "Price", value: "US$99", hint: "what it costs, or Free" },
    { label: "Format", value: "Google Meet", hint: "where it happens" },
    { label: "Notice", value: "24 hours", hint: "how far ahead to ask" },
    { label: "Booking window", value: "Next 30 days", hint: "how far out you take bookings" },
  ] as AmaRow[],
  cta: "Book an hour",
  /** The subject line the email starts with. */
  subject: "AMA",

  about: {
    title: "About me",
    paragraphs: [
      "I’m Hari, a full stack app developer. My work spans Android, iOS and web apps, backends and real-time systems, and AI engineering. I build mostly in Flutter, Node.js, NestJS and Firebase, and in Python for models.",
      "I’ve built chat, payments and e-commerce apps at ILapz Technologies, and shipped full releases to Google Play and the App Store, version after version. I hold an MCA from Bharathiar University, India.",
      "I care most about the parts that don’t show: encryption that holds up, servers that stay up, and flows that explain themselves when something goes wrong. ArmorDef, a password manager with double AES encryption, is where that shows most.",
      "I put knowledge into checks and systems, hand repetitive work to tools, and keep my own attention on judgment and taste.",
    ],
  },

  topics: {
    title: "Topics",
    heading: "AI doesn’t have to be the starting point.",
    intro: "Careers, products and engineering can look like separate problems. Often they come down to the same judgment: what’s worth doing, what a system can handle, and what still needs you.",
    items: [
      { title: "Mobile, web and full-stack engineering", body: "Technical choices, architecture, and shipping with confidence." },
      { title: "Backends and real-time systems", body: "APIs, sockets, databases, and keeping them fast under load." },
      { title: "AI engineering and models", body: "Where a model helps, where it doesn’t, and how to test it." },
      { title: "Security and encryption", body: "Protecting data properly, and thinking like someone attacking it." },
      { title: "Releases and the app stores", body: "Getting to Google Play and the App Store, and staying there." },
      { title: "Career moves and learning fast", body: "Choosing opportunities, changing fields, and building the habit of shipping." },
      { title: "Anything else on your mind", body: "If it’s on your mind, it’s fair game." },
    ] as AmaTopic[],
  },

  booking: {
    title: "Booking",
    steps: [
      "Email me with a couple of times that suit you, and say which time zone you are in.",
      "Tell me what you want to work through, and drop in any useful links.",
      "I’ll confirm a time and send a payment link, so your card details never touch this site.",
      "After payment, you’ll get the calendar invite and meeting link by email.",
      "That email also says how to reschedule or cancel.",
    ],
  },

  policy: {
    title: "Rescheduling and refunds",
    body: "If we’re at least 24 hours out, you can reschedule or cancel for free, and a cancellation is refunded in full. Inside 24 hours, refunds are no longer automatic.",
  },
};

export const amaRows = ama.rows.filter((r) => r.value || (import.meta.env.DEV && site.drafts));
