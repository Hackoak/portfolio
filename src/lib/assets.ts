/**
 * Optional single-file assets.
 *
 * A static `import symbol from "../assets/symbol.svg"` is a *build error* when
 * the file isn't there — which makes "delete my stuff and add yours" a broken
 * first five minutes for anyone taking this template. `import.meta.glob` doesn't
 * care: a pattern that matches nothing resolves to an empty object, so a missing
 * asset becomes `undefined` and the component that wanted it just doesn't render.
 *
 * Same trick the writing covers already use (see content/writing.ts).
 *
 * Any of these extensions works, so you can drop in a .webp where the template
 * shipped a .png without renaming anything.
 */
const files = import.meta.glob("../assets/*.{png,jpg,jpeg,webp,avif,svg}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

/** The URL for `src/assets/<name>.<ext>`, whichever extension it's saved as. */
function asset(name: string): string | undefined {
  const hit = Object.entries(files).find(([path]) => {
    const file = path.split("/").pop()!;
    return file.slice(0, file.lastIndexOf(".")) === name;
  });
  return hit?.[1];
}

/** Small mark above your name in the hero. Omit for a hero that opens on the name. */
export const symbol = asset("symbol");

/** The avatar in the nav dock. Falls back to the symbol, then to your initials. */
export const avatar = asset("home") ?? asset("avatar");

/** The wide image in the "watching" section. Omit and the section disappears. */
export const widget = asset("widget");
