import { tocIds, type TocNode } from "./SectionNav";
import "./railnav.css";

/** child id → parent id, so a parent can stay filled while its child is read. */
function parentMap(nodes: TocNode[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const n of nodes) for (const c of n.children ?? []) map.set(c.id, n.id);
  return map;
}

type RowState = "read" | "active" | "ahead";

/**
 * The rail shared by the experience and project pages: one short rule per
 * section, indented and shortened for nested sections. The rule lengthens as
 * the section is reached and shortens again once it has been read, so the
 * rail doubles as a progress line without adding a second indicator. Hovering
 * or tabbing into it opens the rules into labels, as the reference does.
 */
export function RailNav({
  nodes,
  active,
  onJump,
  label = "On this page",
}: {
  nodes: TocNode[];
  active: string;
  onJump: (id: string) => void;
  label?: string;
}) {
  const ids = tocIds(nodes);
  const at = Math.max(0, ids.indexOf(active));
  const parents = parentMap(nodes);

  // A child being read means its parent section has been reached too.
  const covered = new Set<string>();
  for (let p = parents.get(active); p; p = parents.get(p)) covered.add(p);

  const state = (id: string): RowState => {
    const i = ids.indexOf(id);
    if (id === active) return "active";
    if (covered.has(id) || (i >= 0 && i < at)) return "read";
    return "ahead";
  };

  const row = (node: TocNode, depth: 0 | 1) => {
    const s = state(node.id);
    return (
      <li key={node.id}>
        <a
          href={`#${node.id}`}
          data-state={s}
          data-depth={depth}
          aria-current={s === "active" ? "true" : undefined}
          onClick={(e) => {
            e.preventDefault();
            onJump(node.id);
          }}
        >
          <span className="rail-tick" aria-hidden />
          <span className="rail-label">{node.label}</span>
        </a>
        {node.children?.length ? (
          <ol className="rail-children">{node.children.map((c) => row(c, 1))}</ol>
        ) : null}
      </li>
    );
  };

  return (
    <nav className="rail" aria-label={label}>
      <ol className="rail-list">{nodes.map((n) => row(n, 0))}</ol>
    </nav>
  );
}
