# Harikrishnan R — portfolio

React, Vite and Tailwind, built as a static site. Based on
[portfolio-template](https://github.com/Mihirmodi27/portfolio-template) (MIT, see LICENSE).

## Run it

```bash
npm install
npm run dev       # includes ✎ writing prompts for unfinished sections
npm run build     # typecheck and build to dist/, without the prompts
npm run preview   # see exactly what visitors will get
```

## Change the content

| To change | Edit |
| --- | --- |
| Name, intro, links, résumé, section order | `src/site.config.ts` |
| Jobs and capabilities | `src/content/experience.ts` |
| Projects and case studies | `src/content/projects.ts` |
| Education and awards | `src/content/background.ts` |
| Résumé page summary and skills | `src/content/resume.ts` |
| Articles | `published` in `src/content/writing.ts` |
| Tools shown with logos | `src/content/stack.ts` |
| Résumé PDF | replace `public/resume.pdf` |

## Add images and extras

- Project screenshots: `src/assets/projects/<slug>/01.png`, `02.png`, …
- Photo galleries: numbered files in `src/assets/playground/` or `snaps/`, then `npm run images`
- Your photo for the bottom bar: `src/assets/home.jpg`
- GitHub repositories: `npm run github -- your-username`, check `src/content/github.json`, commit it

Sections with nothing in them do not appear on the published site.
See [CONTENT.md](CONTENT.md) for what is still to be collected.

## Deploy

Build command `npm run build`, output `dist/`. `vercel.json` handles page refreshes.

Before publishing, note that `public/resume.pdf` is downloadable by anyone,
including whatever contact details it contains.

## The footer's visitor counter

The footer shows a stub with the visitor's number and a world map of where visits come from. With no setup, the stub counts visits from that browser only and the map stays hidden. To count everyone:

1. Create a Cloudflare Worker from `server/visit-worker.js` and bind a KV namespace to it as `VISITS`.
2. Set the `ALLOW_ORIGIN` variable to your site's address.
3. Put the Worker's URL in `visits.endpoint` in `src/site.config.ts`.

Open your own site once with `?me=1` so your visits are not counted (`?me=0` undoes it). Only a rounded location and a device type are stored; no addresses.

For the strip of squares, set `strip` in `site.config.ts` with your date of birth and milestones; without it the strip shows months of working life. `node scripts/build-map.mjs` redraws the world map from public-domain Natural Earth data.
