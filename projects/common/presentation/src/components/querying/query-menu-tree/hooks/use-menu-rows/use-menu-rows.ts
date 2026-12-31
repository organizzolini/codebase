import {
  QUERY_MENU_KEY_SEPARATOR,
  QUERY_MENU_MATCH_LIMIT,
} from "../../query-menu-tree.constants";

import type {
  QueryMenuColumn,
  QueryMenuDrawn,
  QueryMenuNestedRow,
  QueryMenuNode,
  QueryMenuRow,
} from "../../query-menu-tree.types";
import type { UseMenuRowsResult } from "./use-menu-rows.types";

// 🧩 Hook

/**
 * Lists and nests a menu tree's rows.
 */
export function useMenuRows(): UseMenuRowsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    listColumns,
    listDefaultOpen,
    listPickedBranches,
    listRows,
    nestRows,
    toRowId,
  };
}

// 🔏 Private Functions

/** The rows a column for each depth, as one branch at most is open in each. */
function listColumns(rows: readonly QueryMenuRow[]): QueryMenuColumn[] {
  const columns: QueryMenuColumn[] = [];

  for (const row of rows) {
    const column = (columns[row.depth] ??= {
      branch: rows.find(({ key }) => key === row.parent),
      rows: [],
    });

    column.rows.push(row);
  }

  return columns;
}

/** Every branch open from the start, with the key of where it sits. */
function listDefaultOpen(
  items: readonly QueryMenuNode[],
): { key: string; node: QueryMenuNode }[] {
  const found: { key: string; node: QueryMenuNode }[] = [];
  const pending: { node: QueryMenuNode; prefix: string }[] = [];

  for (const node of items) {
    pending.push({ node, prefix: "" });
  }

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    const { node, prefix } = next;
    const key = `${prefix}${node.value}`;

    if (node.disabled === true) {
      continue;
    }

    if (node.defaultOpen === true && node.children !== undefined) {
      found.push({ key, node });
    }

    // Ahead of its siblings, so that rows keep the order they are drawn in.
    for (const [at, child] of (node.children ?? []).entries()) {
      pending.splice(at, 0, {
        node: child,
        prefix: `${key}${QUERY_MENU_KEY_SEPARATOR}`,
      });
    }
  }

  return found;
}

/** A flat row per value matching the search, an enabled one if any. */
function listMatches(
  items: readonly QueryMenuNode[],
  words: readonly string[],
): QueryMenuRow[] {
  const matches = new Map<string, QueryMenuRow>();
  const pending: { isDisabled: boolean; node: QueryMenuNode }[] = [];

  for (const node of items) {
    pending.push({ isDisabled: false, node });
  }

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    const { node } = next;
    const isDisabled = next.isDisabled || node.disabled === true;

    // Every word must be in the label, the note, the header or a keyword.
    const text = [node.label, node.note, node.header, ...(node.keywords ?? [])]
      .join(" ")
      .toLowerCase();
    let hasWords = true;

    for (const word of words) {
      hasWords &&= text.includes(word);
    }

    if (
      (node.checkable === true || node.children === undefined) &&
      hasWords &&
      (matches.get(node.value)?.isDisabled ?? true)
    ) {
      matches.set(node.value, {
        depth: 0,
        isBranch: false,
        isDisabled,
        isExpanded: false,
        key: node.value,
        node,
        parent: undefined,
      });
    }

    for (const [at, child] of (node.children ?? []).entries()) {
      pending.splice(at, 0, { isDisabled, node: child });
    }
  }

  return [...matches.values()];
}

/** A row per node, followed by its children's while it is open. */
function listOpenRows(
  items: readonly QueryMenuNode[],
  open: readonly string[],
): QueryMenuRow[] {
  const rows: QueryMenuRow[] = [];
  const pending: Pick<QueryMenuRow, "depth" | "heading" | "node" | "parent">[] =
    [];

  for (const sibling of toHeaded(items)) {
    pending.push({ ...sibling, depth: 0, parent: undefined });
  }

  for (let next = pending.shift(); next !== undefined; next = pending.shift()) {
    const { depth, heading, node, parent } = next;
    const isBranch = node.children !== undefined;
    const isDisabled = node.disabled === true;
    const key =
      parent === undefined
        ? node.value
        : `${parent}${QUERY_MENU_KEY_SEPARATOR}${node.value}`;
    const isExpanded = !isDisabled && isBranch && open.includes(key);

    rows.push({
      depth,
      heading,
      isBranch,
      isDisabled,
      isExpanded,
      key,
      node,
      parent,
    });

    if (isExpanded) {
      for (const [at, child] of toHeaded(node.children ?? []).entries()) {
        pending.splice(at, 0, { ...child, depth: depth + 1, parent: key });
      }
    }
  }

  return rows;
}

/** The key of every branch with a picked value beneath it. */
function listPickedBranches(
  items: readonly QueryMenuNode[],
  picked: readonly string[],
): string[] {
  const found = new Set<string>();
  const pending: { node: QueryMenuNode; path: readonly string[] }[] = [];

  for (const node of items) {
    pending.push({ node, path: [] });
  }

  // The loop also reaches what it appends.
  for (const { node, path } of pending) {
    if (picked.includes(node.value)) {
      for (const [at] of path.entries()) {
        found.add(path.slice(0, at + 1).join(QUERY_MENU_KEY_SEPARATOR));
      }
    }

    for (const child of node.children ?? []) {
      pending.push({ node: child, path: [...path, node.value] });
    }
  }

  return [...found];
}

/** The rows to draw: open branches as a tree, or a search's first matches. */
function listRows(
  items: readonly QueryMenuNode[],
  state: Readonly<{
    noteBranches?: boolean | undefined;
    open: readonly string[];
    query: string;
  }>,
): QueryMenuDrawn {
  const words = state.query.toLowerCase().split(/\s+/u).filter(Boolean);

  if (words.length === 0) {
    return { isCut: false, rows: listOpenRows(items, state.open) };
  }

  const matches = listMatches(items, words);
  const rows =
    state.noteBranches === true ? noteShared(items, matches) : matches;

  return {
    isCut: rows.length > QUERY_MENU_MATCH_LIMIT,
    rows: rows.slice(0, QUERY_MENU_MATCH_LIMIT),
  };
}

/** The rows as nested groups, each branch holding the rows drawn beneath it. */
function nestRows(rows: readonly QueryMenuRow[]): QueryMenuNestedRow[] {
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

/** Matches sharing a name, each noting the branch it is listed beneath. */
function noteShared(
  items: readonly QueryMenuNode[],
  matches: readonly QueryMenuRow[],
): QueryMenuRow[] {
  const branches = new Map<QueryMenuNode, string>();
  const counts = new Map<string, number>();
  const pending = [...items];
  const rows: QueryMenuRow[] = [];

  // The loop also reaches what it appends.
  for (const node of pending) {
    for (const child of node.children ?? []) {
      branches.set(child, node.label);
      pending.push(child);
    }
  }

  for (const { node } of matches) {
    counts.set(node.label, (counts.get(node.label) ?? 0) + 1);
  }

  for (const row of matches) {
    const branch = branches.get(row.node);
    const note = [branch, row.node.note].filter(Boolean).join(": ");
    const isShared = counts.get(row.node.label) !== 1;

    rows.push(
      isShared && branch !== undefined
        ? { ...row, node: { ...row.node, note } }
        : row,
    );
  }

  return rows;
}

/** Neighbors, each with the heading it is the first under. */
function toHeaded(
  nodes: readonly QueryMenuNode[],
): Pick<QueryMenuRow, "heading" | "node">[] {
  const headed: Pick<QueryMenuRow, "heading" | "node">[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of nodes) {
    const isSame = node.header === headed.at(-1)?.node.header;

    headed.push({ heading: isSame ? undefined : node.header, node });
  }

  return headed;
}

/** The id a row is drawn with, for the search box to point to. */
function toRowId(prefix: string, key: string): string {
  return `${prefix}-${encodeURIComponent(key)}`;
}
