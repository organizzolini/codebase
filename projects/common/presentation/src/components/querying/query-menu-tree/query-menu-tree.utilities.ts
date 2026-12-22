import type {
  QueryMenuKeyAction,
  QueryMenuNestedRow,
  QueryMenuNode,
  QueryMenuRow,
} from "./query-menu-tree.types";

// 🌎 Public Functions

/** The options at or beneath a node, and checkable branches when asked. */
export function listLeaves(
  node: QueryMenuNode,
  branches = false,
): QueryMenuNode[] {
  const leaves: QueryMenuNode[] = [];
  const pending = [node];

  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    if (next.children === undefined && next.lazy !== true) {
      leaves.push(next);
    } else {
      if (branches && next.checkable === true) {
        leaves.push(next);
      }

      const children = next.children ?? [];

      for (let index = children.length - 1; index >= 0; index -= 1) {
        const child = children[index];

        if (child !== undefined) {
          pending.push(child);
        }
      }
    }
  }

  return leaves;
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
  const rows: QueryMenuRow[] = [];

  for (const item of items) {
    if (query === "") {
      rows.push(
        ...listOpenRows(item, {
          depth: 0,
          open: state.open,
          parent: undefined,
        }),
      );
    } else {
      for (const node of listLeaves(item, true)) {
        if (`${node.label} ${node.note ?? ""}`.toLowerCase().includes(query)) {
          rows.push({
            depth: 0,
            isBranch: false,
            isExpanded: false,
            node,
            parent: undefined,
          });
        }
      }
    }
  }

  return rows;
}

/** The rows as nested groups, each branch holding the rows drawn beneath it. */
export function nestRows(rows: readonly QueryMenuRow[]): QueryMenuNestedRow[] {
  const roots: QueryMenuNestedRow[] = [];
  const path: QueryMenuNestedRow[] = [];

  for (const row of rows) {
    const nested = { children: [], row };

    path.length = row.depth;
    (path[row.depth - 1]?.children ?? roots).push(nested);
    path[row.depth] = nested;
  }

  return roots;
}

/** What a key does on the row at an index, if anything: arrows move, Enter and Space press. */
export function readKey(
  key: string,
  rows: readonly QueryMenuRow[],
  index: number,
): QueryMenuKeyAction | undefined {
  const row = rows[index];

  if (row === undefined) {
    return undefined;
  }

  const target =
    toStep(key, rows, index) ?? toBranchMove(key, row, rows[index + 1]);

  if (target !== undefined) {
    return { kind: "move", value: target };
  }

  if (key === " " && row.isBranch && row.node.checkable === true) {
    return { kind: "check" };
  }

  return isPress(key, row) ? { kind: "press" } : undefined;
}

/** How many of a branch's options are picked, as `picked/total`, or nothing when none are. */
export function toCounts(
  node: QueryMenuNode,
  picked: readonly string[],
): string | undefined {
  const leaves = listLeaves(node);
  let count = 0;

  for (const leaf of leaves) {
    if (picked.includes(leaf.value)) {
      count += 1;
    }
  }

  return count === 0 ? undefined : `${count}/${leaves.length}`;
}

/** The values with one added, or taken away when it is there. */
export function toggleValue(
  values: readonly string[],
  value: string,
): string[] {
  const next = new Set(values);

  if (!next.delete(value)) {
    next.add(value);
  }

  return [...next];
}

// 🔏 Private Functions

/** Whether a key presses the row: Enter or Space, or Right or Left on a branch that opens or closes. */
function isPress(key: string, row: QueryMenuRow): boolean {
  if (key === "Enter" || key === " ") {
    return true;
  }

  return (
    (key === "ArrowRight" && row.isBranch && !row.isExpanded) ||
    (key === "ArrowLeft" && row.isExpanded)
  );
}

/** A node's row, then its children's when it is open. */
function listOpenRows(
  node: QueryMenuNode,
  place: Readonly<{
    depth: number;
    open: readonly string[];
    parent: string | undefined;
  }>,
): QueryMenuRow[] {
  const isBranch = node.children !== undefined || node.lazy === true;
  const isExpanded = isBranch && place.open.includes(node.value);
  const rows = [
    {
      depth: place.depth,
      isBranch,
      isExpanded,
      node,
      parent: place.parent,
    },
  ];

  if (isExpanded) {
    for (const child of node.children ?? []) {
      rows.push(
        ...listOpenRows(child, {
          depth: place.depth + 1,
          open: place.open,
          parent: node.value,
        }),
      );
    }
  }

  return rows;
}

/** The row Right or Left moves to: into an open branch, or out to the parent of a closed row. */
function toBranchMove(
  key: string,
  row: QueryMenuRow,
  next: QueryMenuRow | undefined,
): string | undefined {
  if (key === "ArrowRight") {
    return next?.parent === row.node.value ? next.node.value : undefined;
  }

  return key === "ArrowLeft" && !row.isExpanded ? row.parent : undefined;
}

/** The row Down or Up moves to. */
function toStep(
  key: string,
  rows: readonly QueryMenuRow[],
  index: number,
): string | undefined {
  if (key === "ArrowDown") {
    return rows[index + 1]?.node.value;
  }

  return key === "ArrowUp" ? rows[index - 1]?.node.value : undefined;
}
