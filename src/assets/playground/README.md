# Playground

Design work, experiments, screenshots — whatever you want in the first folder on
the home page.

Drop number-prefixed images here (`001.png`, `002.jpg`, …) and run:

```bash
npm run images
```

That resizes each to fit 1200px on the long edge, converts it to WebP, deletes
the original, and regenerates `src/content/playgroundDims.ts` so the grid can
reserve each tile's height before the image loads.

The number sets the order. Files without a numeric prefix are ignored, which
keeps raw exports and iCloud duplicates out of the grid.

The tiles currently here are generated placeholders — delete them. Empty the
folder entirely and the Playground folder, its nav icon and its route all
disappear on their own.
