import { createElement } from "react";

import { BranchSplitButton } from "../branch-split-button/branch-split-button";
import { COUNT_BADGE_CLASS_NAME } from "../branch-split-button/branch-split-button.constants";
import {
  toCountText,
  toSplitLevel,
} from "../branch-split-button/branch-split-button.utilities";
import { NodeMenu } from "../node-menu/node-menu";
import { addNodeValues } from "../node-menu/node-menu.utilities";

import { ParentBox } from "./components/parent-box/parent-box";
import { countPicked, toggleSplit } from "./query-cascader-split.utilities";
import { SHARED_TAIL } from "./query-cascader.constants";

import type { NodeRelation } from "../node-menu/node-menu.types";
import type {
  BranchRelations,
  ParentContext,
  PickModel,
} from "./query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🌎 Public Functions

/**
 * Each branch's rows that can be picked: its children, every one beneath it, and those with none beneath them.
 */
export function listBranchRelations(
  items: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): Map<string, Record<NodeRelation, string[]>> {
  const relations = new Map<string, Record<NodeRelation, string[]>>();

  for (const node of items) {
    const children = node.children ?? [];

    if (children.length > 0) {
      const descendants = listOffered(children, canPick);

      relations.set(node.value, {
        children: listValues(children, (child) => canPick(child)),
        descendants: listValues(descendants, () => true),
        leaves: listValues(
          descendants,
          (below) => (below.children ?? []).length === 0,
        ),
      });

      for (const [value, nested] of listBranchRelations(children, canPick)) {
        relations.set(value, nested);
      }
    }
  }

  return relations;
}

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

// 🔏 Private Functions

/**
 * The rows with an ellipsis menu at the right of every branch, whose items add the branch's children, descendants or leaves to the picks.
 */
export function toNodeMenuItems(
  items: readonly CascaderNode[],
  context: Readonly<{
    onValueChange: (value: string[]) => void;
    relations: BranchRelations;
    value: readonly string[];
    verb: string;
  }>,
): CascaderNode[] {
  const rows: CascaderNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of items) {
    const relation = context.relations.get(node.value);

    if (relation === undefined) {
      rows.push(node);
    } else {
      rows.push({
        ...node,
        children: toNodeMenuItems(node.children ?? [], context),
        trailing: createElement(
          "span",
          { className: "flex items-center gap-1" },
          node.trailing === undefined
            ? toCountBadge(
                countPicked(relation.leaves, context.value),
                relation.leaves.length,
              )
            : node.trailing,
          createElement(NodeMenu, {
            name: node.label,
            onSelect: (selected: NodeRelation) => {
              context.onValueChange(
                addNodeValues(context.value, relation[selected]),
              );
            },
            verb: context.verb,
          }),
        ),
      });
    }
  }

  return rows;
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

/**
 * The rows with a node menu at every branch when the list has a verb, else the rows as they are.
 */
export function withNodeMenus(
  rows: readonly CascaderNode[],
  items: readonly CascaderNode[],
  context: Readonly<{
    model: PickModel;
    onValueChange: (value: string[]) => void;
    value: readonly string[];
    verb?: string | undefined;
  }>,
): CascaderNode[] {
  return context.verb === undefined
    ? [...rows]
    : toNodeMenuItems(rows, {
        onValueChange: context.onValueChange,
        relations: listBranchRelations(items, context.model.isOffered),
        value: context.value,
        verb: context.verb,
      });
}

/**
 * The rows beneath some, depth first, that are offered.
 */
function listOffered(
  nodes: readonly CascaderNode[],
  canPick: (node: CascaderNode) => boolean,
): CascaderNode[] {
  const found: CascaderNode[] = [];

  for (const node of nodes) {
    if (canPick(node)) {
      found.push(node);
    }

    found.push(...listOffered(node.children ?? [], canPick));
  }

  return found;
}

/**
 * The values of the rows that satisfy a test, a tag taken once.
 */
function listValues(
  nodes: readonly CascaderNode[],
  keep: (node: CascaderNode) => boolean,
): string[] {
  const values: string[] = [];

  for (const node of nodes) {
    if (keep(node)) {
      values.push(node.value);
    }
  }

  return uniqueByTag(values);
}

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

/**
 * The row values with a tag that sits beneath several parents taken once.
 */
function uniqueByTag(values: readonly string[]): string[] {
  const unique = new Map<string, string>();

  for (const value of values) {
    const tag = value.replace(SHARED_TAIL, "");

    unique.set(tag, unique.get(tag) ?? value);
  }

  return [...unique.values()];
}
