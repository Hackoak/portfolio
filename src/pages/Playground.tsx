import { site } from "../site.config";
import { playground } from "../content/galleries";
import { Gallery } from "../components/Gallery";

// The tiles are collected in content/galleries.ts — see the note there on adding
// work to the folder.
export function Playground() {
  return <Gallery items={playground} emptyText={site.pages.playground.empty} />;
}
