import { stack, stackIconPaths, type StackTool } from "../content/stack";

/**
 * A tool's mark, always inside the same 20px box so logos and lettermarks share
 * one optical column and the labels line up down the grid.
 */
export function Mark({ mark }: { mark: StackTool["mark"] }) {
  if (mark.kind === "letters") {
    return (
      <span
        aria-hidden
        className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-[5px] border border-gray-alpha-400 px-[3px] text-[8.5px] font-medium leading-none tracking-[0.02em] text-muted"
      >
        {mark.letters}
      </span>
    );
  }
  const d = mark.kind === "path" ? mark.d : stackIconPaths[mark.slug];
  return (
    <span aria-hidden className="flex h-5 w-5 shrink-0 items-center justify-center">
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-[17px] w-[17px]">
        <path d={d} />
      </svg>
    </span>
  );
}

/**
 * The stack, as two columns of marked labels rather than a wall of chips — the
 * logos already do the grouping work, so boxing each one adds nothing.
 */
export function Stack() {
  return (
    <ul className="grid grid-cols-1 gap-x-8 gap-y-3.5 sm:grid-cols-2">
      {stack.map((tool) => (
        <li
          key={tool.label}
          className="reveal flex items-center gap-2.5 text-[13px] leading-[1.4] text-gray-900"
        >
          <Mark mark={tool.mark} />
          {tool.label}
        </li>
      ))}
    </ul>
  );
}
