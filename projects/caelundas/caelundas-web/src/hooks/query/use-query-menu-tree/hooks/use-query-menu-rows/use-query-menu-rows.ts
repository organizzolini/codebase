import type {
  QueryMenuRow,
  UseQueryMenuRowsResult,
} from "./use-query-menu-rows.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the rows a tree draws and how the highlight moves among them.
 */
export function useQueryMenuRows(): UseQueryMenuRowsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findNextRow, listRows, toggleOpen };
}

// 🔏 Private Functions

/**
 * The value of the row a step from the highlighted one, skipping disabled rows; the first or last when none is highlighted.
 */
function findNextRow(
  rows: readonly QueryMenuRow[],
  highlighted: string | undefined,
  step: -1 | 1,
): string | undefined {
  const enabled = rows.filter((row) => row.node.disabled !== true);
  const index = enabled.findIndex((row) => row.node.value === highlighted);

  if (index === -1) {
    return (step === 1 ? enabled[0] : enabled.at(-1))?.node.value;
  }

  const next = Math.min(Math.max(index + step, 0), enabled.length - 1);

  return enabled[next]?.node.value;
}

/**
 * The rows of every kept item that matches a search, flat, in tree order; a name found beneath two branches is noted with its branch's.
 */
function listMatchRows(
  items: readonly CascaderNode[],
  query: string,
  keep: (node: CascaderNode) => boolean,
): QueryMenuRow[] {
  const found: { node: CascaderNode; parentLabel: string | undefined }[] = [];
  const pending = [...items]
    .toReversed()
    .map((node) => ({ node, parentLabel: undefined as string | undefined }));

  for (let entry = pending.pop(); entry !== undefined; entry = pending.pop()) {
    if (keep(entry.node) && matchesQuery(entry.node, query)) {
      found.push(entry);
    }

    for (const child of (entry.node.children ?? []).toReversed()) {
      pending.push({ node: child, parentLabel: entry.node.label });
    }
  }

  const counts = new Map<string, number>();

  for (const { node } of found) {
    counts.set(node.label, (counts.get(node.label) ?? 0) + 1);
  }

  return found.map(({ node, parentLabel }) => ({
    depth: 0,
    isBranch: false,
    isExpanded: false,
    node:
      parentLabel !== undefined && (counts.get(node.label) ?? 0) > 1
        ? {
            ...node,
            description:
              node.description === undefined
                ? parentLabel
                : `${parentLabel}: ${node.description}`,
          }
        : node,
    parent: undefined,
  }));
}

/**
 * The rows to draw: open branches' rows as a tree, or every kept match flat while searching.
 */
function listRows(
  items: readonly CascaderNode[],
  context: Readonly<{
    keep: (node: CascaderNode) => boolean;
    open: readonly string[];
    query: string;
  }>,
): QueryMenuRow[] {
  return context.query.trim() === ""
    ? listTreeRows(items, context.open)
    : listMatchRows(items, context.query, context.keep);
}

/**
 * The rows of the tree, a branch's rows following it while it is open.
 */
function listTreeRows(
  items: readonly CascaderNode[],
  open: readonly string[],
): QueryMenuRow[] {
  const rows: QueryMenuRow[] = [];
  const pending: { depth: number; node: CascaderNode; parent?: string }[] = [
    ...items,
  ]
    .toReversed()
    .map((node) => ({ depth: 0, node }));

  for (let entry = pending.pop(); entry !== undefined; entry = pending.pop()) {
    const children = entry.node.children ?? [];
    const isExpanded = children.length > 0 && open.includes(entry.node.value);

    rows.push({
      depth: entry.depth,
      isBranch: children.length > 0,
      isExpanded,
      node: entry.node,
      parent: entry.parent,
    });

    if (isExpanded) {
      for (const child of children.toReversed()) {
        pending.push({
          depth: entry.depth + 1,
          node: child,
          parent: entry.node.value,
        });
      }
    }
  }

  return rows;
}

/**
 * Whether an item's name, note or keywords hold every word of the search.
 */
function matchesQuery(node: CascaderNode, query: string): boolean {
  const text = [node.label, node.description ?? "", ...(node.keywords ?? [])]
    .join(" ")
    .toLowerCase();

  return query
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => word !== "")
    .every((word) => text.includes(word));
}

/**
 * The open branches after one opens or closes.
 */
function toggleOpen(open: readonly string[], value: string): string[] {
  return open.includes(value)
    ? open.filter((entry) => entry !== value)
    : [...open, value];
}
