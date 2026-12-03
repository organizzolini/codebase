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
 * How a multi-pick list settles picks when a branch box is its own tag: a press ticks only that row; disabled branches only open.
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
 * Each branch's leaves: rows that can be picked with none beneath, a repeated tag counted once.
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
 * The picks after a split button: all leaves picked, or cleared when already so; the branch's own pick stays.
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

// 🔏 Private Functions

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
