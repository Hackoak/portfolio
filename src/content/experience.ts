/** A thing I do, with the paragraph that says what doing it actually looks like. */
export type Capability = {
  /** Anchor id and table-of-contents target on /experience. */
  id: string;
  title: string;
  body: string;
};

export type CaseStudy = {
  title: string;
  /** Shorter name for tight surfaces, like the CV, where the full title wraps. */
  shortTitle?: string;
  body: string;
  /** Optional link to the full write-up. */
  href?: string;
};

/**
 * Case studies come in groups so client work can run unlabelled (it's the
 * default) while internal tools get called out as internal.
 */
export type CaseStudyGroup = {
  /** Blank for the default group; set to head the group with its own heading. */
  label?: string;
  /**
   * Anchor id. Set it alongside a label to give the group its own row in the
   * table of contents, as a sibling of "Case studies" rather than beneath it.
   */
  id?: string;
  items: CaseStudy[];
};

export type Experience = {
  /** Anchor id on /experience; also the React key in the home list. */
  id: string;
  company: string;
  title: string;
  blurb: string;
  dates: { from: string; to: string };
  /** Inline markdown (**bold**, *em*) — see lib/markdown. */
  bullets: string[];
  /**
   * Whether the company gets its own section on /experience. Roles with
   * nothing to say beyond the blurb stay on the home list only.
   */
  detailed?: boolean;
  caseStudies?: CaseStudyGroup[];
};


/**
 * What you do, as a handful of named capabilities. Each `id` doubles as the
 * anchor on /experience and picks the line icon from components/CapabilityIcon.
 */
export const capabilities: Capability[] = [
  {
    id: "build",
    title: "Mobile and web apps",
    body: "Android, iOS and web apps, mostly in Flutter and Dart, including chat, payments and e-commerce. State, offline behaviour and release builds are part of the job, not an afterthought.",
  },
  {
    id: "domains",
    title: "Backend and APIs",
    body: "Node.js, NestJS and Socket.io services for real-time chat and notifications, Firebase (Firestore, Auth, Cloud Functions, Messaging) and MongoDB behind them. I design the API with the app that will call it.",
  },
  {
    id: "ai",
    title: "AI engineering and models",
    body: "Python with TensorFlow and PyTorch: preparing data, building and training models, and turning the results into something an app or a service can use.",
  },
  {
    id: "cloud",
    title: "Cloud and servers",
    body: "AWS, server setup and Linux, so what I build has somewhere solid to run.",
  },
  {
    id: "product",
    title: "Releases",
    body: "Full rollouts on Google Play and the Apple App Store: store policies, versioning and smooth updates for existing users.",
  },
  {
    id: "security",
    title: "Security",
    body: "AES encryption in ArmorDef, GPG, and a standing interest in cyber security.",
  },
];

/** Your roles, newest first. */
export const experiences: Experience[] = [
  {
    id: "ilapz",
    company: "ILapz Technologies",
    title: "Full Stack App Developer",
    blurb: "Remote, Trivandrum. Android and iOS apps with Node.js backends.",
    dates: { from: "Feb 2022", to: "Present" },
    detailed: true,
    bullets: [
      "Develop **Android and iOS** apps.",
      "Build backends with **Node.js, NestJS and Socket.io** for real-time chat and notifications.",
      "Handle complete release rollouts on **Google Play** and the **App Store**.",
      "Led several full-cycle app releases, from architecture to publishing.",
      "Integrated Firebase (Firestore, Auth, Cloud Functions, Messaging) across multiple apps.",
      "Use Python, TensorFlow and PyTorch to extract insights from data.",
    ],
    caseStudies: [
      {
        items: [
          {
            title: "Real-time chat and notifications",
            body: "Backends in Node.js, NestJS and Socket.io that deliver chat messages and notifications as they happen.",
          },
          {
            title: "Taking apps from architecture to the stores",
            body: "Full-cycle releases on Google Play and the App Store, covering store policy compliance, versioning and smooth user updates.",
          },
        ],
      },
    ],
  },
  {
    id: "astutex",
    company: "Astutex Technology Solutions",
    title: "Flutter Developer",
    blurb: "Chennai. Android, iOS and web apps built in Flutter.",
    dates: { from: "Oct 2020", to: "Jan 2022" },
    detailed: true,
    bullets: [
      "Developed **Android, iOS and web** applications.",
      "Built apps with chat, payments, e-commerce, Dialogflow and Firebase.",
      "Worked closely with colleagues on app functionality and design.",
    ],
    caseStudies: [
      {
        items: [
          {
            title: "Chat, payments and e-commerce in one app",
            body: "A Flutter application combining chat, payments and e-commerce with Dialogflow and Firebase.",
          },
        ],
      },
    ],
  },
];
