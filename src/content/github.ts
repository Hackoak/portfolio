export type Repo = { name: string; description: string | null; url: string; language: string | null };

// A glob rather than an import, so a missing file is simply "no repositories".
const files = import.meta.glob("./github.json", { eager: true, import: "default" }) as Record<
  string,
  { user: string; repos: Repo[] }
>;

export const github = Object.values(files)[0];
export const repos: Repo[] = github?.repos ?? [];
