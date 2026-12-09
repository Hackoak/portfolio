/**
 * Saves your public repositories to src/content/github.json:
 *
 *   npm run github -- your-username
 *
 * Runs on your machine, uses no token, and the site makes no request of its own.
 * Check the file before committing, then rerun whenever you want it refreshed.
 */
import { writeFileSync } from "node:fs";

const user = process.argv[2];
if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(user ?? "")) {
  console.error("Usage: npm run github -- <username>");
  process.exit(1);
}

const response = await fetch(`https://api.github.com/users/${user}/repos?type=owner&sort=pushed&per_page=100`, {
  headers: { Accept: "application/vnd.github+json", "User-Agent": "portfolio-build" },
});
if (!response.ok) {
  console.error(`GitHub answered ${response.status}. Nothing was written.`);
  process.exit(1);
}

const repos = (await response.json())
  .filter((r) => !r.fork && !r.archived && !r.private)
  .slice(0, 6)
  .map((r) => ({ name: r.name, description: r.description, url: r.html_url, language: r.language }));

writeFileSync(new URL("../src/content/github.json", import.meta.url), JSON.stringify({ user, repos }, null, 2) + "\n");
console.log(`Wrote ${repos.length} repositories for ${user}.`);
