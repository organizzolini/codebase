import { findFullBranches, listPostOrder } from "./query-cascader.utilities";

import type { PickModel } from "./query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * How a list of several picks reads and settles them when every row beneath a branch counts: a branch's box picks every row beneath it, branches among them though never itself, and clearing it clears them all. A branch is shown ticked when it is picked itself or every row beneath it is; its own value is a pick only when a branch above picked it.
 */
export function createAllPickModel(
  items: readonly CascaderNode[],
  context: Readonly<{
    canPick: (node: CascaderNode) => boolean;
    value: readonly string[];
  }>,
): PickModel {
  const branches = listBranchRows(items, context.canPick);
  const isOffered = (node: CascaderNode): boolean =>
    branches.has(node.value) || context.canPick(node);
  const full = findFullBranches(items, context.value, isOffered);
  const shown = [...new Set([...context.value, ...full])];

  return {
    isOffered,
    selectable: isOffered,
    settle: (next) => settleAllPress(next, { branches, full, previous: shown }),
    shown,
  };
}

// 🔏 Private Functions

/**
 * Puts the rows in the picks.
 */
function addAll(picks: Set<string>, rows: Iterable<string> | undefined): void {
  for (const row of rows ?? []) {
    picks.add(row);
  }
}

/**
 * Takes the rows out of the picks.
 */
function deleteAll(
  picks: Set<string>,
  rows: Iterable<string> | undefined,
): void {
  for (const row of rows ?? []) {
    picks.delete(row);
  }
}

/**
 * Each branch with every row beneath it that can be picked, branches among them.
 */
function listBranchRows(
  items: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): Map<string, string[]> {
  const branches = new Map<string, string[]>();
  const rows = new Map<string, string[]>();

  for (const node of listPostOrder(items)) {
    const below: string[] = [];

    for (const child of node.children ?? []) {
      below.push(...(rows.get(child.value) ?? []));
    }

    if (below.length > 0) {
      branches.set(node.value, below);
    }

    rows.set(node.value, canPick(node) ? [node.value, ...below] : below);
  }

  return branches;
}

/**
 * The picks after a press: a branch newly ticked brings its rows and never itself, one cleared takes its rows with it, and a branch shown ticked only from its rows is never a pick.
 */
function settleAllPress(
  next: readonly string[],
  context: Readonly<{
    branches: ReadonlyMap<string, readonly string[]>;
    full: ReadonlySet<string>;
    previous: readonly string[];
  }>,
): string[] {
  const settled = new Set(next);

  // The rows a branch newly ticked brings, and the rows one newly cleared takes.
  for (const value of next) {
    if (!context.previous.includes(value) && context.branches.has(value)) {
      settled.delete(value);
      addAll(settled, context.branches.get(value));
    }
  }

  for (const value of context.previous) {
    if (!next.includes(value)) {
      deleteAll(settled, context.branches.get(value));
    }
  }

  deleteAll(settled, context.full);

  return [...settled];
}
