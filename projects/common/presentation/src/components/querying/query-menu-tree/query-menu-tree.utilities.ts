import type { QueryMenuNode, QueryMenuRow } from "./query-menu-tree.types";

// 🌎 Public Functions

/** How many of the leaves at or beneath a node are picked. */
export function countPicked(
  node: QueryMenuNode,
  picked: readonly string[],
): number {
  return listLeaves(node).filter((leaf) => picked.includes(leaf.value)).length;
}

/** The leaves at or beneath a node. */
export function listLeaves(node: QueryMenuNode): QueryMenuNode[] {
  const children = node.children ?? [];

  return children.length === 0
    ? [node]
    : children.flatMap((child) => listLeaves(child));
}

/**
 * The rows to draw: open branches as a tree, or every leaf matching the
 * search, flat.
 */
export function listRows(
  items: readonly QueryMenuNode[],
  state: Readonly<{ open: readonly string[]; query: string }>,
): QueryMenuRow[] {
  const query = state.query.trim().toLowerCase();

  if (query !== "") {
    return items
      .flatMap((item) => listLeaves(item))
      .filter((leaf) =>
        `${leaf.label} ${leaf.note ?? ""}`.toLowerCase().includes(query),
      )
      .map((node) => ({ depth: 0, isBranch: false, isExpanded: false, node }));
  }

  return items.flatMap((item) => listOpenRows(item, 0, state.open));
}

/** The values with one added, or taken away when it is there. */
export function toggleValue(
  values: readonly string[],
  value: string,
): string[] {
  return values.includes(value)
    ? values.filter((entry) => entry !== value)
    : [...values, value];
}

// 🔏 Private Functions

/** A node's row, then its children's when it is open. */
function listOpenRows(
  node: QueryMenuNode,
  depth: number,
  open: readonly string[],
): QueryMenuRow[] {
  const isBranch = node.children !== undefined || node.lazy === true;
  const isExpanded = isBranch && open.includes(node.value);
  const row = { depth, isBranch, isExpanded, node };

  return isExpanded
    ? [
        row,
        ...(node.children ?? []).flatMap((child) =>
          listOpenRows(child, depth + 1, open),
        ),
      ]
    : [row];
}
