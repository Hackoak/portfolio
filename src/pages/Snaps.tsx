import { site } from "../site.config";
import { snaps } from "../content/galleries";
import { Gallery } from "../components/Gallery";

// The tiles are collected in content/galleries.ts — see the note there on adding
// photos to the folder.
export function Snaps() {
  return <Gallery items={snaps} emptyText={site.pages.snaps.empty} />;
}
