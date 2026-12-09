/**
 * Favourites: the films and music behind the hover cards in About, and the
 * longer list of sites, apps, people and things on /favorites.
 */
export type Film = { title: string; year: string; paper: string; ink: string };
export type Track = { track: string; artist: string; note: string; sleeve: string };

/** Hover over "films" in About and these fan out. Poster art is drawn from the title, not copied. */
export const films: Film[] = [
  { title: "The Shape of Water", year: "2017", paper: "#1f5a63", ink: "#e8f3ef" },
  { title: "The Handmaiden", year: "2016", paper: "#a8452b", ink: "#fbeed9" },
  { title: "Get Out", year: "2017", paper: "#f1efe9", ink: "#141414" },
  { title: "Yavarum Nalam", year: "2009", paper: "#1c2230", ink: "#e5e9f2" },
];

/** What "music" shows. Set it to the song on repeat; null hides the card (a ✎ prompt shows in `npm run dev`). */
export const music: Track | null = null;

export type FavKind = "Products" | "People" | "Sites" | "Fonts" | "Movies";
export type Favorite = { name: string; note: string; url: string; kind: FavKind };

/** The summary shown above the list. */
export const favoritesSummary =
  "Sites, products, typefaces, films and people worth your time. A number of these were picked up from Akash Bhadange's favorites list at designerdada.com.";


export const favoriteKinds: FavKind[] = ["Products", "People", "Sites", "Fonts", "Movies"];

export const favorites: Favorite[] = [
  { name: "Zoë Barker", note: "One of the best illustrators and artists around.", url: "https://zoebarkerdraws.com", kind: "People" },
  { name: "Katagami", note: "An all-in-one variable font, and free.", url: "https://katagami.kevinliu.studio", kind: "Fonts" },
  { name: "The Bridge on the River Kwai", note: "An Oscar-winning classic from 1957.", url: "https://www.netflix.com", kind: "Movies" },
  { name: "Tetris", note: "The story of how Henk Rogers found Tetris in 1988.", url: "https://tv.apple.com", kind: "Movies" },
  { name: "time.fyi", note: "A landing page that is clear, concise and direct.", url: "https://time.fyi", kind: "Sites" },
  { name: "Lofree Block", note: "A keyboard with a lot of nostalgia in it.", url: "https://www.lofree.co", kind: "Products" },
  { name: "Stand By Me", note: "A cult classic that never gets old.", url: "https://www.netflix.com", kind: "Movies" },
  { name: "The Dig", note: "Stunning cinematography and gentle pacing.", url: "https://www.netflix.com", kind: "Movies" },
  { name: "Perfect Days", note: "A humble little film, and an enriching one.", url: "https://mubi.com", kind: "Movies" },
  { name: "Geist & Geist Mono", note: "A product typeface that just works.", url: "https://vercel.com/font", kind: "Fonts" },
  { name: "Departure Mono", note: "A beautiful pixel monospace font.", url: "https://departuremono.com", kind: "Fonts" },
  { name: "Neal Agarwal", note: "Playful web toys. Set aside a couple of hours.", url: "https://neal.fun", kind: "People" },
  { name: "Minimum", note: "A directory of minimal websites.", url: "https://mnmm.xyz", kind: "Sites" },
  { name: "Curated Supply", note: "A wishlist of things worth owning someday.", url: "https://curated.supply", kind: "Sites" },
  { name: "Alan Menken", note: "Portfolio of an award-winning songwriter.", url: "https://alanmenken.com", kind: "People" },
  { name: "Clay", note: "Top-notch product and website design.", url: "https://clay.earth", kind: "Sites" },
  { name: "Lovi", note: "A very simple landing page.", url: "https://lovi.care", kind: "Sites" },
  { name: "Stripe Dev", note: "Proof that engineering blogs can be thoughtful.", url: "https://stripe.dev", kind: "Sites" },
  { name: "Stripe Press", note: "Books worth owning.", url: "https://press.stripe.com", kind: "Sites" },
  { name: "ogimage Gallery", note: "Design inspiration for social share images.", url: "https://www.ogimage.gallery", kind: "Sites" },
  { name: "Hardik Pandya", note: "A brilliant design leader.", url: "https://hvpandya.com", kind: "People" },
  { name: "Darius Dan", note: "Distinctive illustration work.", url: "https://dariusdan.com", kind: "People" },
  { name: "Gavin Nelson", note: "Designer at Linear.", url: "https://nelson.co", kind: "People" },
  { name: "Dieter Rams", note: "A lasting source of design principles.", url: "https://rams-foundation.org", kind: "People" },
  { name: "Bauhaus Clock", note: "A minimal clock screensaver for the Mac.", url: "https://bauhausclock.com", kind: "Products" },
  { name: "Foxchat", note: "A lightweight Intercom alternative.", url: "https://foxchat.dev", kind: "Products" },
  { name: "Superlist", note: "A beautiful notes and to-do app.", url: "https://superlist.com", kind: "Products" },
  { name: "Granola", note: "An AI notepad for meetings and calls.", url: "https://www.granola.ai", kind: "Products" },
  { name: "Hugeicons", note: "A huge icon library for any project.", url: "https://hugeicons.com", kind: "Sites" },
  { name: "Thiings.co", note: "Everyday 3D icons.", url: "https://www.thiings.co", kind: "Sites" },
  { name: "Seline", note: "Privacy-friendly analytics with taste.", url: "https://seline.com", kind: "Products" },
  { name: "Leica M6", note: "A camera built to be handed down.", url: "https://leica-camera.com", kind: "Products" },
  { name: "Literal", note: "A home for the bookworm in you.", url: "https://literal.club", kind: "Products" },
  { name: "Flighty", note: "A flight tracker for aviation geeks.", url: "https://flighty.com", kind: "Products" },
  { name: "Anthropic", note: "An AI company worth trusting.", url: "https://www.anthropic.com", kind: "Products" },
  { name: "Figma", note: "Where design gets done.", url: "https://www.figma.com", kind: "Products" },
];
