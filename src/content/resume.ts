/**
 * The parts of /resume that the Experience page doesn't carry. Roles come from
 * `content/experience.ts`, education and awards from `content/background.ts`.
 */
export type SkillGroup = {
  label: string;
  items: string[];
};

export const summary =
  "Full stack app developer working across Android, iOS and web. I build backends with Node.js, NestJS and Socket.io, ship apps to Google Play and the App Store, integrate Firebase, and work in AI engineering with Python, TensorFlow and PyTorch.";

/** Left off the public page on purpose; set a string to show it. */
export const phone: string | null = null;

export const skillGroups: SkillGroup[] = [
  { label: "Languages", items: ["Dart", "Python", "TypeScript", "JavaScript", "HTML", "CSS"] },
  { label: "Technologies", items: ["Node.js", "NestJS", "AWS", "Server setup", "Linux", "MongoDB", "Git", "GPG"] },
  { label: "Machine learning", items: ["TensorFlow", "PyTorch"] },
  { label: "Interests", items: ["Cyber security", "IoT", "Cloud platforms", "Automation", "AI / ML"] },
];
