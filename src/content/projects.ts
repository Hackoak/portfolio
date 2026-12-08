/**
 * Side projects. Add `href` when there is somewhere to send people; without one
 * the card renders as plain text rather than a dead link.
 */
export type Project = {
  title: string;
  body: string;
  tags: string[];
  href?: string;
};

export const projects: Project[] = [
  {
    title: "ArmorDef",
    body: "A password manager that keeps every account in one place, with double AES encryption.",
    tags: ["Android", "iOS", "Web", "AES"],
  },
  {
    title: "AI Personal Assistant",
    body: "Scheduling, home automation, weather, face detection and voice chat.",
    tags: ["Python", "AI", "Voice"],
  },
];
