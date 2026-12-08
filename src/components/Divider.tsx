/**
 * Hairline divider between sections, constrained to the column width
 * (not the full viewport).
 */
export function Divider() {
  return (
    <div className="col my-3" aria-hidden>
      <hr className="border-0 h-[0.5px] bg-gray-alpha-300" />
    </div>
  );
}
