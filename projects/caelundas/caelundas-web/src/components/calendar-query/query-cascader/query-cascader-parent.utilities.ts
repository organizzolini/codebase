import { createElement } from "react";

import { BranchSplitButton } from "../branch-split-button/branch-split-button";
import { ParentBox } from "../parent-box/parent-box";

import { isSplitFull, toggleSplit } from "./query-cascader-split.utilities";

import type { ParentContext } from "./query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🌎 Public Functions

/**
 * What a parent's box shows: ticked when it is picked itself, or when it is no pick and every leaf beneath is; partly ticked when some leaves are.
 */
export function toBoxState(
  node: CascaderNode,
  context: Readonly<ParentContext>,
): "checked" | "empty" | "mixed" {
  const leaves = context.leaves.get(node.value) ?? [];
  const picked = leaves.filter((leaf) => context.value.includes(leaf)).length;

  if (context.canPick(node)) {
    if (context.value.includes(node.value)) {
      return "checked";
    }
  } else if (leaves.length > 0 && picked === leaves.length) {
    return "checked";
  }

  return picked > 0 ? "mixed" : "empty";
}

/**
 * The picks after a press on a parent's box: the parent itself ticked or cleared, or, for a parent that is no pick, its leaves.
 */
export function toggleParentBox(
  node: CascaderNode,
  context: Readonly<ParentContext>,
): string[] {
  const leaves = context.leaves.get(node.value) ?? [];

  if (!context.canPick(node)) {
    return context.boxPicksLeaves
      ? toggleSplit(leaves, context.value)
      : [...context.value];
  }

  if (context.value.includes(node.value)) {
    // A list of one row is never emptied by its own box.
    return node.radio === true
      ? [...context.value]
      : context.value.filter((row) => row !== node.value);
  }

  return [...context.value, node.value];
}

/**
 * The rows with a box at the head of every parent, and its split button when asked: the box shows what lies beneath, and presses pick the parent, never open it.
 */
export function toParentItems(
  items: readonly CascaderNode[],
  context: Readonly<ParentContext>,
): CascaderNode[] {
  const rows: CascaderNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of items) {
    rows.push(
      (node.children ?? []).length === 0 ? node : toParentRow(node, context),
    );
  }

  return rows;
}

// 🔏 Private Functions

/**
 * A parent's row: its children likewise, and its icon led by its box and split button.
 */
function toParentRow(
  node: CascaderNode,
  context: Readonly<ParentContext>,
): CascaderNode {
  const leaves = context.leaves.get(node.value) ?? [];
  const live =
    context.canPick(node) || (context.boxPicksLeaves && leaves.length > 0);

  return {
    ...node,
    children: toParentItems(node.children ?? [], context),
    icon: createElement(
      "span",
      { className: "ms-1 flex items-center gap-2" },
      createElement(ParentBox, {
        disabled: !live,
        name: node.label,
        onToggle: () => {
          context.onValueChange(toggleParentBox(node, context));
        },
        radio: node.radio,
        state: toBoxState(node, context),
      }),
      context.split && leaves.length > 0
        ? createElement(BranchSplitButton, {
            active: isSplitFull(leaves, context.value),
            name: node.label,
            onToggle: () => {
              context.onValueChange(toggleSplit(leaves, context.value));
            },
          })
        : null,
      node.icon,
    ),
  };
}
