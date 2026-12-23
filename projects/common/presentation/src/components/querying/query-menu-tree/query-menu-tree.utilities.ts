import { QUERY_MENU_KEY_SEPARATOR } from "./query-menu-tree.constants";

import type {
  QueryMenuKeyAction,
  QueryMenuLimit,
  QueryMenuNestedRow,
  QueryMenuNode,
  QueryMenuRow,
} from "./query-menu-tree.types";

// 🌎 Public Functions

/** Whether a branch draws a box; one standing for its leaves needs multiple picks. */
export function hasBox(node: QueryMenuNode, multiple: boolean): boolean {
  return node.checkable === true || (multiple && node.checkable === "leaves");
}

/** Every branch open from the start, with the key of where it sits. */
export function listDefaultOpen(
  items: readonly QueryMenuNode[],
  parent?: string,
): { key: string; node: QueryMenuNode }[] {
  return items.flatMap((node) => {
    const key = toKey(parent, node.value);
    const inner = listDefaultOpen(node.children ?? [], key);

    return node.defaultOpen === true && isBranch(node)
      ? [{ key, node }, ...inner]
      : inner;
  });
}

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

/** What each ellipsis menu item takes from beneath a branch, distinct. */
export function listRelations(
  node: QueryMenuNode,
): Record<"children" | "descendants" | "leaves", string[]> {
  const pickable = (node.children ?? []).filter(
    (child) => !isBranch(child) || child.checkable === true,
  );

  return {
    children: listValues(pickable),
    descendants: listValues(
      listLeaves(node, true).filter((found) => found !== node),
    ),
    leaves: listValues(listLeaves(node)),
  };
}

/**
 * The rows to draw: open branches as a tree, or every leaf matching the
 * search, flat and once each.
 */
export function listRows(
  items: readonly QueryMenuNode[],
  state: Readonly<{ open: readonly string[]; query: string }>,
): QueryMenuRow[] {
  const query = state.query.trim().toLowerCase();
  const rows: QueryMenuRow[] = [];
  const listed = new Set<string>();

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
        const text = `${node.label} ${node.note ?? ""}`.toLowerCase();

        if (!listed.has(node.value) && text.includes(query)) {
          listed.add(node.value);
          rows.push({
            depth: 0,
            isBranch: false,
            isExpanded: false,
            key: node.value,
            node,
            parent: undefined,
          });
        }
      }
    }
  }

  return rows;
}

/** The distinct values of some nodes. */
export function listValues(nodes: readonly QueryMenuNode[]): string[] {
  return [...new Set(nodes.map((node) => node.value))];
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
    return { key: target, kind: "move" };
  }

  if (key === " " && row.isBranch && hasBox(row.node, true)) {
    return { kind: "check" };
  }

  return isPress(key, row) ? { kind: "press" } : undefined;
}

/** A row's box: its own pick, or how many of the leaves it stands for are. */
export function toChecked(
  row: QueryMenuRow,
  picked: readonly string[],
): "mixed" | boolean {
  const { node } = row;

  if (row.isBranch && node.checkable === "leaves") {
    const state = toPickState(listValues(listLeaves(node)), picked);

    return state === false && node.partial === true ? "mixed" : state;
  }

  const isPicked = picked.includes(node.value);
  // Only something beneath a checkable branch being picked leaves its box mixed.
  const isPartial =
    node.partial === true || toCounts(node, picked) !== undefined;

  return !isPicked && node.checkable === true && isPartial ? "mixed" : isPicked;
}

/** How many of a branch's options are picked, as `picked/total`, or nothing when none are. */
export function toCounts(
  node: QueryMenuNode,
  picked: readonly string[],
): string | undefined {
  const values = listValues(listLeaves(node));
  const count = values.filter((value) => picked.includes(value)).length;

  return count === 0 ? undefined : `${count}/${values.length}`;
}

/** The picks with values all added, or cleared when all were; nothing when none or capped. */
export function toggleAll(
  picked: readonly string[],
  values: readonly string[],
  limit?: QueryMenuLimit,
): string[] | undefined {
  if (values.length === 0) {
    return undefined;
  }

  const missing = values.filter((value) => !picked.includes(value));

  if (missing.length === 0) {
    return picked.filter((value) => !values.includes(value));
  }

  return missing.some((value) => limit?.blocks(value) === true)
    ? undefined
    : [...picked, ...missing];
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

/** The picks after a row is picked, or nothing when it cannot change them. */
export function toNextPicks(
  row: QueryMenuRow,
  state: Readonly<{
    limit: QueryMenuLimit | undefined;
    multiple: boolean;
    picked: readonly string[];
  }>,
): string[] | undefined {
  if (row.isBranch && row.node.checkable === "leaves") {
    const values = listValues(listLeaves(row.node));

    return toggleAll(state.picked, values, state.limit);
  }

  return state.multiple
    ? toggleValue(state.picked, row.node.value)
    : [row.node.value];
}

/** Whether all, some or none of some values are picked. */
export function toPickState(
  values: readonly string[],
  picked: readonly string[],
): "mixed" | boolean {
  const count = values.filter((value) => picked.includes(value)).length;

  if (count === 0) {
    return false;
  }

  return count === values.length || "mixed";
}

// 🔏 Private Functions

/** Whether a node holds rows, loaded or still to load. */
function isBranch(node: QueryMenuNode): boolean {
  return node.children !== undefined || node.lazy === true;
}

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
  const key = toKey(place.parent, node.value);
  const isExpanded = isBranch(node) && place.open.includes(key);
  const rows = [
    {
      depth: place.depth,
      isBranch: isBranch(node),
      isExpanded,
      key,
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
          parent: key,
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
    return next?.parent === row.key ? next.key : undefined;
  }

  return key === "ArrowLeft" && !row.isExpanded ? row.parent : undefined;
}

/** A row's key: its parent's, then its own value. */
function toKey(parent: string | undefined, value: string): string {
  return parent === undefined
    ? value
    : `${parent}${QUERY_MENU_KEY_SEPARATOR}${value}`;
}

/** The row Down or Up moves to. */
function toStep(
  key: string,
  rows: readonly QueryMenuRow[],
  index: number,
): string | undefined {
  if (key === "ArrowDown") {
    return rows[index + 1]?.key;
  }

  return key === "ArrowUp" ? rows[index - 1]?.key : undefined;
}
