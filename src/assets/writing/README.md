# Post covers

Drop optimized cover images here (e.g. `01-cover.webp`) and reference them by
filename in `coverName` in `src/content/writing.ts`:

```ts
coverName: "01-cover.webp",
coverAspect: "1600 / 640",   // match the image, or the hero crops
```

Set `coverAspect` to the image's real ratio so the hero box reserves the right
height. A post with no `coverName`, or one pointing at a file that isn't here,
falls back to the default hero rather than breaking.
