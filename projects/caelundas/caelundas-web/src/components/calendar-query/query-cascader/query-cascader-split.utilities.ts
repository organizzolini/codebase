import { createElement } from "react";

import { BranchSplitButton } from "../branch-split-button/branch-split-button";
import { toSplitLevel } from "../branch-split-button/branch-split-button.utilities";

import { SHARED_TAIL } from "./query-cascader.constants";
import { listPostOrder } from "./query-cascader.utilities";

import type { PickModel } from "./query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * How many of a branch's leaves are picked.
 */
export function countPicked(
  leaves: readonly string[],
  value: readonly string[],
): number {
  let picked = 0;

  for (const leaf of leaves) {
    if (value.includes(leaf)) {
      picked += 1;
    }
  }

  return picked;
}

/**
 * How a list of several picks reads and settles them when a branch's box is the branch's own tag: only a row that can be picked offers a box, a press ticks or clears only that row, and a branch is never ticked by the picks beneath it. A branch that cannot be picked has no box and only opens.
 */
export function createTagPickModel(
  context: Readonly<{
    canPick: (node: CascaderNode) => boolean;
    value: readonly string[];
  }>,
): PickModel {
  const isOffered = context.canPick;

  return {
    isOffered,
    selectable: isOffered,
    settle: (next) => [...next],
    shown: [...context.value],
  };
}

/**
 * Whether every leaf beneath a branch is picked; a branch with none is never.
 */
export function isSplitFull(
  leaves: readonly string[],
  value: readonly string[],
): boolean {
  return leaves.length > 0 && leaves.every((leaf) => value.includes(leaf));
}

/**
 * Each branch with the rows that can be picked and hold none beneath them, its leaves; a tag that sits beneath it more than once is one leaf.
 */
export function listBranchLeaves(
  items: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): Map<string, string[]> {
  const branches = new Map<string, string[]>();
  const leaves = new Map<string, string[]>();

  for (const node of listPostOrder(items)) {
    const children = node.children ?? [];

    if (children.length > 0) {
      const below = uniqueLeaves(children, leaves);

      branches.set(node.value, below);
      leaves.set(node.value, below);
    } else if (canPick(node)) {
      leaves.set(node.value, [node.value]);
    }
  }

  return branches;
}

/**
 * The picks after a branch's split button: its leaves all picked, or all cleared when they already were; the branch's own pick is left as it is.
 */
export function toggleSplit(
  leaves: readonly string[],
  value: readonly string[],
): string[] {
  return isSplitFull(leaves, value)
    ? value.filter((row) => !leaves.includes(row))
    : [...new Set([...value, ...leaves])];
}

/**
 * The rows with each parent's split button drawn right of its box, ahead of its icon.
 */
export function toSplitItems(
  items: readonly CascaderNode[],
  context: Readonly<{
    leaves: ReadonlyMap<string, readonly string[]>;
    onValueChange: (value: string[]) => void;
    value: readonly string[];
  }>,
): CascaderNode[] {
  const rows: CascaderNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of items) {
    const leaves = context.leaves.get(node.value) ?? [];
    const children =
      node.children === undefined
        ? undefined
        : toSplitItems(node.children, context);

    rows.push({
      ...node,
      ...(children === undefined ? {} : { children }),
      ...(leaves.length === 0 || node.disabled === true
        ? {}
        : {
            // The button, then the icon, with a gap so nothing touches the box before them.
            icon: createElement(
              "span",
              { className: "ms-1 flex items-center gap-2" },
              createElement(BranchSplitButton, {
                level: toSplitLevel(
                  countPicked(leaves, context.value),
                  leaves.length,
                ),
                name: node.label,
                onToggle: () => {
                  context.onValueChange(toggleSplit(leaves, context.value));
                },
                total: leaves.length,
              }),
              node.icon,
            ),
          }),
    });
  }

  return rows;
}

/**
 * The leaves beneath some rows, a tag that sits beneath them more than once taken once.
 */
function uniqueLeaves(
  children: readonly CascaderNode[],
  leaves: ReadonlyMap<string, readonly string[]>,
): string[] {
  const unique = new Map<string, string>();

  for (const child of children) {
    for (const leaf of leaves.get(child.value) ?? []) {
      const tag = leaf.replace(SHARED_TAIL, "");

      unique.set(tag, unique.get(tag) ?? leaf);
    }
  }

  return [...unique.values()];
}
