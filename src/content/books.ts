/**
 * The bookshelf on the home page: one spine per book, click one to open it.
 * Spine and cover are drawn from this list, so adding a book is one line.
 * Sizes are in px at full scale (the shelf scales them down a little).
 */
export type Book = {
  id: string;
  title: string;
  author: string;
  /** Spine width and height. Taller and wider for a thicker book. */
  spine: { w: number; h: number };
  /** Cover aspect, used to size the book when it opens. */
  cover: { w: number; h: number };
  /** Flat colours for the drawn spine and cover. */
  ink: string;
  paper: string;
};

export const books: Book[] = [
  { id: "atomic-habits", title: "Atomic Habits", author: "James Clear", spine: { w: 30, h: 246 }, cover: { w: 331, h: 500 }, paper: "#f2c230", ink: "#1b1b1b" },
  { id: "48-laws-of-power", title: "The 48 Laws of Power", author: "Robert Greene", spine: { w: 54, h: 274 }, cover: { w: 350, h: 500 }, paper: "#7a1f2b", ink: "#f3e3c3" },
  { id: "steve-jobs", title: "Steve Jobs", author: "Walter Isaacson", spine: { w: 45, h: 282 }, cover: { w: 163, h: 250 }, paper: "#f4f4f2", ink: "#111111" },
  { id: "subtle-art", title: "The Subtle Art of Not Giving a F*ck", author: "Mark Manson", spine: { w: 34, h: 238 }, cover: { w: 327, h: 500 }, paper: "#ee6a1f", ink: "#ffffff" },
  { id: "chanakya-niti", title: "Chanakya Niti", author: "Acharya Chanakya", spine: { w: 36, h: 248 }, cover: { w: 327, h: 500 }, paper: "#9c2f1f", ink: "#f6d98a" },
  { id: "attack-on-titan", title: "Attack on Titan", author: "Hajime Isayama", spine: { w: 34, h: 242 }, cover: { w: 460, h: 687 }, paper: "#2f4a3a", ink: "#f1e8cf" },
  { id: "vinland-saga", title: "Vinland Saga", author: "Makoto Yukimura", spine: { w: 36, h: 252 }, cover: { w: 460, h: 695 }, paper: "#27384f", ink: "#e9eef5" },
  { id: "jojo-part-7", title: "JoJo's Part 7: Steel Ball Run", author: "Hirohiko Araki", spine: { w: 34, h: 244 }, cover: { w: 460, h: 724 }, paper: "#0d7a5f", ink: "#fde68a" },
  { id: "berserk", title: "Berserk", author: "Kentaro Miura", spine: { w: 40, h: 262 }, cover: { w: 460, h: 657 }, paper: "#0b0b0d", ink: "#dc2626" },
  { id: "jujutsu-kaisen", title: "Jujutsu Kaisen", author: "Gege Akutami", spine: { w: 34, h: 240 }, cover: { w: 460, h: 720 }, paper: "#ffffff", ink: "#111827" },
];
