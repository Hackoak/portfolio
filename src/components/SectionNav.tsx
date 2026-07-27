import { useMemo, useState } from "react";

export type TocNode = {
  /** Id of the heading this row jumps to. */
  id: string;
  label: string;
  children?: TocNode[];
};

/** Flattens the tree into document order — what the scroll spy measures. */
export function tocIds(nodes: TocNode[]): string[] {
  return nodes.flatMap((n) => [n.id, ...tocIds(n.children ?? [])]);
}

/** child id → parent id, so the section an active row belongs to stays lit. */
function parentMap(nodes: TocNode[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const n of nodes) for (const c of n.children ?? []) map.set(c.id, n.id);
  return map;
}

type RowState = "active" | "ancestor" | "rest";

function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="h-3.5 w-3.5"
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

/**
 * One row. Top-level rows sit flush and carry no marker — they read as the
 * headings they are, and the active one takes a heavier weight so its state
 * isn't signalled by colour alone. Nested rows carry a horizontal marker that
 * extends and darkens when active, and which doubles as their indent; it sits
 * in a fixed-width box so growing it never nudges the label.
 */
function Row({
  node,
  state,
  nested,
  onJump,
}: {
  node: TocNode;
  state: RowState;
  nested?: boolean;
  onJump: (id: string) => void;
}) {
  const tone =
    state === "active"
      ? "text-gray-1000"
      : state === "ancestor"
        ? "text-gray-900"
        : "text-gray-600 hover:text-gray-1000";

  const marker =
    state === "active"
      ? "w-4 bg-gray-1000"
      : state === "ancestor"
        ? "w-2.5 bg-gray-600"
        : "w-2 bg-gray-500";

  return (
    <a
      href={`#${node.id}`}
      aria-current={state === "active" ? "true" : undefined}
      onClick={(e) => {
        e.preventDefault();
        onJump(node.id);
      }}
      className={`flex items-start gap-2.5 py-[3px] text-[13px] leading-[1.4] transition-colors duration-150 ease-geist ${tone} ${
        !nested && state === "active" ? "font-medium" : ""
      }`}
    >
      {nested && (
        <span aria-hidden className="mt-[9px] w-4 shrink-0">
          <span
            className={`block h-px transition-[width,background-color] duration-150 ease-geist motion-reduce:transition-none ${marker}`}
          />
        </span>
      )}
      {node.label}
    </a>
  );
}

/** Shared tree rendering for both presentations. */
function Rows({
  nodes,
  active,
  parents,
  onJump,
}: {
  nodes: TocNode[];
  active: string;
  parents: Map<string, string>;
  onJump: (id: string) => void;
}) {
  const state = (id: string): RowState =>
    id === active ? "active" : parents.get(active) === id ? "ancestor" : "rest";

  return (
    <>
      {nodes.map((n) => (
        <li key={n.id}>
          <Row node={n} state={state(n.id)} onJump={onJump} />
          {n.children && (
            <ul className="flex flex-col">
              {n.children.map((c) => (
                <li key={c.id}>
                  <Row node={c} state={state(c.id)} nested onJump={onJump} />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </>
  );
}

/**
 * Table of contents for a long page. Rows are real in-page anchors, so they
 * work without JavaScript and can be copied as links; the click handler takes
 * over to scroll smoothly and to keep the URL in step.
 *
 * Two presentations of the same tree: `SectionNav` is the sticky rail that
 * lives in the left margin on wide screens, `SectionNavCompact` the disclosure
 * that replaces it when there's no margin to put it in.
 */
export function SectionNav({
  nodes,
  active,
  onJump,
}: {
  nodes: TocNode[];
  active: string;
  onJump: (id: string) => void;
}) {
  const parents = useMemo(() => parentMap(nodes), [nodes]);

  return (
    <nav aria-label="On this page">
      <ul className="flex flex-col">
        <Rows nodes={nodes} active={active} parents={parents} onJump={onJump} />
      </ul>
    </nav>
  );
}

/**
 * The narrow-screen table of contents: collapsed to a single row so it costs
 * one line above the article, and closing itself once you've jumped.
 */
export function SectionNavCompact({
  nodes,
  active,
  onJump,
}: {
  nodes: TocNode[];
  active: string;
  onJump: (id: string) => void;
}) {
  const parents = useMemo(() => parentMap(nodes), [nodes]);
  const [open, setOpen] = useState(false);

  const jump = (id: string) => {
    setOpen(false);
    onJump(id);
  };

  return (
    <details
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="group rounded-xl border border-gray-alpha-300"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-2.5 text-[13px] text-gray-1000 [&::-webkit-details-marker]:hidden">
        On this page
        <span className="text-gray-600 transition-transform duration-200 ease-geist group-open:rotate-180 motion-reduce:transition-none">
          <ChevronDownIcon />
        </span>
      </summary>
      <ul className="flex flex-col border-t border-gray-alpha-300 px-3.5 py-2">
        <Rows nodes={nodes} active={active} parents={parents} onJump={jump} />
      </ul>
    </details>
  );
}
