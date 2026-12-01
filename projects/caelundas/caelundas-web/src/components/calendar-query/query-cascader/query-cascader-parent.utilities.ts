import { createElement } from "react";

import { BranchSplitButton } from "../branch-split-button/branch-split-button";
import { COUNT_BADGE_CLASS_NAME } from "../branch-split-button/branch-split-button.constants";
import {
  toCountText,
  toSplitLevel,
} from "../branch-split-button/branch-split-button.utilities";

import { ParentBox } from "./components/parent-box/parent-box";
import { countPicked, toggleSplit } from "./query-cascader-split.utilities";

import type { ParentContext } from "./query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🌎 Public Functions

/**
 * A parent's box state: ticked when the parent is itself picked, else empty; leaves show on the split button and count.
 */
export function toBoxState(
  node: CascaderNode,
  context: Readonly<ParentContext>,
): "checked" | "empty" {
  return context.canPick(node) && context.value.includes(node.value)
    ? "checked"
    : "empty";
}

/**
 * The chip right of a parent counting leaves picked over all; none when none are.
 */
export function toCountBadge(picked: number, total: number): ReactNode {
  const text = toCountText(picked, total);

  return text === undefined
    ? null
    : createElement(
        "span",
        {
          "aria-label": `${text} picked beneath`,
          className: COUNT_BADGE_CLASS_NAME,
          "data-slot": "branch-count",
        },
        text,
      );
}

/**
 * The picks after a press on a parent's box: the parent itself ticked or cleared; a parent that is no pick changes nothing.
 */
export function toggleParentBox(
  node: CascaderNode,
  context: Readonly<ParentContext>,
): string[] {
  if (!context.canPick(node)) {
    return [...context.value];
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
 * The rows with a box at every parent's head, and a split button when asked; presses pick the parent.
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
 * A parent's row: its children likewise, its icon led by its box and split button, and its count of leaves picked.
 */
function toParentRow(
  node: CascaderNode,
  context: Readonly<ParentContext>,
): CascaderNode {
  const leaves = context.leaves.get(node.value) ?? [];
  const picked = countPicked(leaves, context.value);

  return {
    ...node,
    children: toParentItems(node.children ?? [], context),
    icon: createElement(
      "span",
      { className: "ms-1 flex items-center gap-2" },
      createElement(ParentBox, {
        disabled: !context.canPick(node),
        name: node.label,
        onToggle: () => {
          context.onValueChange(toggleParentBox(node, context));
        },
        radio: node.radio,
        state: toBoxState(node, context),
      }),
      context.split && leaves.length > 0
        ? createElement(BranchSplitButton, {
            level: toSplitLevel(
              countPicked(leaves, context.value),
              leaves.length,
            ),
            name: node.label,
            onToggle: () => {
              context.onValueChange(toggleSplit(leaves, context.value));
            },
            total: leaves.length,
          })
        : null,
      node.icon,
    ),
    trailing: toCountBadge(picked, leaves.length),
  };
}
