import { LocalClock } from "./LocalClock";

/** Footer for the reading pages; the home page carries the clock in its rail. */
export function Footer() {
  return (
    <footer className="pb-28 pt-2">
      <div className="col">
        <LocalClock />
      </div>
    </footer>
  );
}
