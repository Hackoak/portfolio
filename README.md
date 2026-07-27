# Portfolio Template

A personal site you can make your own in an afternoon: a home page that
introduces you, folders for your work, writing and photos, and a long-form
experience page. React + Vite + Tailwind, deployed static — no CMS, no database,
no server.

Light and dark themes, reduced-motion and reduced-transparency aware, keyboard
navigable throughout.

It ships filled in with placeholder content (Ada Sinclair, who does not exist) so
you can see every section working before you start replacing things.

**[See it running →](https://portfolio-template-two-woad.vercel.app)**

That demo is this repository, unmodified. What you see is what you get on a fresh
clone, before you change a line.

## Quickstart

```bash
npm install
npm run dev
```

Then, in order:

1. **Edit [`src/site.config.ts`](src/site.config.ts).** Your name, role, bio,
   links, location, and which sections exist. This is the only file you *have*
   to touch — everything on the home page comes from it.
2. **Fill in [`src/content/`](src/content/)** — your roles, posts, and tools.
   Replace the placeholders; delete what doesn't apply to you.
3. **Swap the images** in [`src/assets/`](src/assets/) and
   [`public/`](public/). The gradient tiles are placeholders. See
   [Images](#images).
4. `npm run build` and deploy the `dist/` folder. See [Deploying](#deploying).

Nothing else needs touching. If you never open a file in `src/components/`,
that's the intended experience.

## What lives where

Content and code are kept strictly apart, so you can pull design updates from
upstream later without fighting merge conflicts over your own writing.

| Path | Yours to edit? | What it is |
| --- | --- | --- |
| `src/site.config.ts` | **Yes — start here** | Identity, links, section order, page titles |
| `src/content/experience.ts` | **Yes** | Capabilities, roles, case studies |
| `src/content/writing.ts` | **Yes** | Posts, as typed blocks |
| `src/content/stack.ts` | **Yes** | The tools you work in |
| `src/assets/` | **Yes** | Your images (see below) |
| `public/` | **Yes** | Favicons, `resume.pdf` — served as-is |
| `src/content/*Dims.ts` | No — generated | Image dimensions, written by `npm run images` |
| `src/components/`, `src/pages/`, `src/lib/`, `src/hooks/` | No | The template itself |
| `src/index.css` | If you like | Colour, type and motion tokens |

## Leave things out and they disappear

Nothing here renders half-empty or links to a dead page. Every optional piece is
gated on whether it actually exists:

| Leave out | What happens |
| --- | --- |
| `posts` in `content/writing.ts` | No Writing folder, no nav icon, no `/writing` route |
| Images in `src/assets/snaps/` | Same, for Snaps — likewise `playground/` |
| `resume: null` | No résumé link in the hero or the nav |
| `life: null` | No "My Life" section, and no stray divider where it was |
| `nowPlaying: null` *or* no `src/assets/widget.*` | No widget section |
| `src/assets/symbol.*` | The hero opens on your name |
| `src/assets/home.*` | The nav avatar falls back to your initials |
| A name in `sections` | That section stops rendering, in the order you set |

So the shortest possible version of this site is a name, a role, and one
paragraph — and it still looks finished.

## Images

Two galleries, both driven by the folder rather than a list you maintain:

```bash
# 1. Drop number-prefixed images in. Order comes from the number.
cp ~/photos/*.jpg src/assets/snaps/          # then rename 01.jpg, 02.jpg, …

# 2. Resize to web scale and regenerate the dimension manifests.
npm run images
```

That resizes each file to fit 1200px on the long edge, converts to WebP, removes
the original, and rewrites `src/content/snapsDims.ts` so the grid can reserve
each tile's height before the image loads. Files without a numeric prefix are
ignored, which keeps raw exports and iCloud duplicates out of the grid.

Single images, all optional, any of `.webp` `.png` `.jpg` `.svg`:

| File | Where it shows |
| --- | --- |
| `src/assets/symbol.*` | Small mark above your name |
| `src/assets/home.*` | Avatar in the nav dock |
| `src/assets/widget.*` | The wide image near the foot of the home page |
| `src/assets/writing/<name>.webp` | Post covers — reference by filename in `coverName` |
| `public/favicon.svg`, `favicon-32.png`, `favicon-512.png`, `apple-touch-icon.png` | Browser and home-screen icons |
| `public/resume.pdf` | The résumé link |

## Making it look like yours

[`src/index.css`](src/index.css) is a small token set, not a stylesheet to fight.
Both themes are defined in one place:

- **Greyscale** — `--color-gray-100` … `--color-gray-1000`, where the step means
  intent (400 border, 900 secondary text, 1000 primary text), not just lightness.
- **Surfaces** — `--color-background-100/200`, plus the `--glass-*` materials.
- **Accent** — `--color-blue-700` drives the focus ring. Links stay monochrome on
  purpose.
- **Type** — `--font-sans`. Swap the Google Fonts link in `index.html` to match.
- **Motion** — `--ease-geist`, and the durations documented beside it.

Dark theme values live in the `:root[data-theme="dark"]` block. Because utilities
reference the same variables, retinting the whole site is a handful of edits
rather than a pass over every component.

Your brand colour also goes in `site.config.ts` as `meta.themeColor`, which tints
mobile browser chrome.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on :5173 |
| `npm run build` | Typecheck, then build to `dist/` |
| `npm run preview` | Serve the built output on :4173 |
| `npm run images` | Optimize gallery folders, regenerate dimension manifests |
| `npm run icons` | Regenerate stack logos from `simple-icons` |

## Deploying

Static output, so anywhere works. The included [`vercel.json`](vercel.json)
rewrites all paths to `index.html`, which client-side routing needs — without it
`/writing` 404s on refresh. On Netlify the equivalent is a `_redirects` file
containing `/* /index.html 200`.

```bash
npm i -g vercel && vercel     # or: connect the repo at vercel.com
```

Build command `npm run build`, output directory `dist`.

## Accessibility

Worth not regressing if you edit the components: a skip link, focus-visible rings
throughout, `aria-*` on every menu and toggle, `prefers-reduced-motion` honoured
by each animation, `prefers-reduced-transparency` swapping the glass for solid
surfaces, and gallery tiles that reserve their aspect ratio so nothing reflows as
images arrive.

## Licence

MIT — see [LICENSE](LICENSE). Use it for your own site, commercially or not, with
or without attribution. A link back is appreciated and never required.

The placeholder content is there to be deleted. Replace it before you deploy —
Ada Sinclair isn't real, and neither are the companies.
