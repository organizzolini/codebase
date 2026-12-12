import type { UseQueryMenuKeysResult } from "./use-query-menu-keys.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what the Left key does in the tree: the row to close, or its parent.
 */
export function useQueryMenuKeys(): UseQueryMenuKeysResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findLeftTarget };
}

// 🔏 Private Functions

/**
 * What Left does on a row: close it when open, else its parent and the rows up; none at the top.
 */
function findLeftTarget(
  items: readonly CascaderNode[],
  expanded: readonly string[],
  position: number,
): undefined | { parent: string; steps: number } {
  const rows = listDrawnRows(items, expanded);
  const focused = rows[position];

  if (focused?.branch === true && expanded.includes(focused.value)) {
    return { parent: focused.value, steps: 0 };
  }

  const parent = focused?.parent;

  return parent === undefined
    ? undefined
    : {
        parent,
        steps: position - rows.findIndex((entry) => entry.value === parent),
      };
}

/**
 * The tree's drawn rows, each with its parent and whether rows lie beneath; open branches only.
 */
function listDrawnRows(
  items: readonly CascaderNode[],
  expanded: readonly string[],
): { branch: boolean; parent: string | undefined; value: string }[] {
  const rows: { branch: boolean; parent: string | undefined; value: string }[] =
    [];
  const pending: { node: CascaderNode; parent: string | undefined }[] = [
    ...items,
  ]
    .toReversed()
    .map((node) => ({ node, parent: undefined }));

  for (let entry = pending.pop(); entry !== undefined; entry = pending.pop()) {
    rows.push({
      branch: (entry.node.children ?? []).length > 0,
      parent: entry.parent,
      value: entry.node.value,
    });

    if (expanded.includes(entry.node.value)) {
      for (const child of (entry.node.children ?? []).toReversed()) {
        pending.push({ node: child, parent: entry.node.value });
      }
    }
  }

  return rows;
}
