import { createElement } from "react";

import { BranchSplitButton } from "../branch-split-button/branch-split-button";
import { COUNT_BADGE_CLASS_NAME } from "../branch-split-button/branch-split-button.constants";
import {
  toCountText,
  toSplitLevel,
} from "../branch-split-button/branch-split-button.utilities";

import { ParentBox } from "./components/parent-box/parent-box";
import {
  countPicked,
  createTagPickModel,
  listBranchLeaves,
  toggleSplit,
  toSplitItems,
} from "./query-cascader-split.utilities";
import {
  FACET_LIST_MAX_HEIGHT,
  LABELS,
  NOTHING,
  UNSELECTABLE_CLASS_NAME,
} from "./query-cascader.constants";
import {
  createPickModel,
  findCascaderItem,
  resolveExpansion,
  resolveSelectable,
  toRows,
} from "./query-cascader.utilities";

import type { ParentContext, PickModel } from "./query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🌎 Public Functions

/**
 * What a change of values does: picks as the model settles them, parents' picks kept.
 */
export function createPressHandlers(
  context: Readonly<{
    items: readonly CascaderNode[];
    model: PickModel;
    onValueChange: (value: string[]) => void;
    parentBoxes: boolean | undefined;
    value: readonly string[];
  }>,
): { handleValueChange: (next: string[]) => void } {
  const { items, model, onValueChange, parentBoxes, value } = context;

  return {
    handleValueChange: (next) => {
      const settled = model.settle(next);

      onValueChange(
        parentBoxes === true ? keepParentPicks(settled, value, items) : settled,
      );
    },
  };
}

/**
 * The picks with each earlier pick of a parent put back: a parent's own box is the only way to change it.
 */
export function keepParentPicks(
  settled: readonly string[],
  previous: readonly string[],
  items: readonly CascaderNode[],
): string[] {
  const kept = previous.filter(
    (value) =>
      !settled.includes(value) &&
      (findCascaderItem(items, value)?.children ?? []).length > 0,
  );

  return [...settled, ...kept];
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
 * How the list reads and settles picks: a branch box as its own tag or its leaves, or plain.
 */
export function toPickModel(
  items: readonly CascaderNode[],
  context: Readonly<{
    branchBoxes: boolean | undefined;
    branchSplit: boolean | undefined;
    cascade: boolean;
    parentBoxes?: boolean | undefined;
    selectable: ((node: CascaderNode) => boolean) | undefined;
    value: readonly string[];
  }>,
): PickModel {
  const selection = resolveSelectable(context.cascade, context.selectable);
  const canPick = (node: CascaderNode): boolean =>
    typeof selection === "function"
      ? selection(node)
      : selection === "any" || (node.children ?? []).length === 0;
  const model =
    context.branchSplit === true
      ? createTagPickModel({ canPick, value: context.value })
      : createPickModel(items, {
          branchBoxes: context.branchBoxes,
          canPick,
          selection,
          value: context.value,
        });

  // With a box of their own a parent is never a pick of the list's, so a press on it opens it.
  return context.parentBoxes === true
    ? {
        ...model,
        selectable: (node) =>
          (node.children ?? []).length === 0 && model.isOffered(node),
      }
    : model;
}

/**
 * The rows of a multi-pick list: radios for one pick, parent boxes and split buttons as configured.
 */
export function toRowItems(
  items: readonly CascaderNode[],
  model: PickModel,
  context: Readonly<{
    branchBoxes?: boolean | undefined;
    branchSplit?: boolean | undefined;
    onValueChange: (value: string[]) => void;
    parentBoxes?: boolean | undefined;
    radio?: boolean | undefined;
    value: readonly string[];
  }>,
): CascaderNode[] {
  const rows = toRows(items, context.radio);
  const split = context.branchSplit === true;
  const leaves = listBranchLeaves(items, model.isOffered);

  if (context.parentBoxes === true) {
    // A branch box with no split button is no pick of its own.
    const derived = context.branchBoxes === true && !split;

    return toParentItems(rows, {
      canPick: derived ? () => false : model.isOffered,
      leaves,
      onValueChange: context.onValueChange,
      split,
      value: context.value,
    });
  }

  return split
    ? toSplitItems(rows, {
        leaves,
        onValueChange: context.onValueChange,
        value: context.value,
      })
    : rows;
}

/**
 * The label of each disabled row, grayed and `aria-disabled`; other rows keep the list's label.
 */
export function toRowLabel(
  model: PickModel,
): (node: CascaderNode) => ReactNode {
  return (node) =>
    model.isOffered(node)
      ? undefined
      : createElement(
          "span",
          {
            "aria-disabled": true,
            className: `${UNSELECTABLE_CLASS_NAME} flex w-full min-w-0 flex-col items-start gap-0.5`,
            "data-slot": "unselectable-label",
          },
          createElement(
            "span",
            { className: "w-full truncate text-start" },
            node.label,
          ),
          node.description === undefined
            ? null
            : createElement(
                "span",
                {
                  className:
                    "text-muted-foreground w-full truncate text-start text-xs",
                  "data-slot": "cascader-item-description",
                },
                node.description,
              ),
        );
}

/**
 * The properties every cascader of the list shares: its expansion, its search and its fixed settings.
 */
export function toSharedProperties(
  context: Readonly<{
    current: readonly string[];
    defaultExpanded: readonly string[] | undefined;
    expanded: readonly string[] | undefined;
    indicator: boolean;
    mode: "columns" | "drill" | "tree";
    onExpandedChange: ((expanded: string[]) => void) | undefined;
    query: string;
    setQuery: (query: string) => void;
    update: (expanded: string[]) => void;
  }>,
): {
  indicator: boolean;
  inline: true;
  inputValue: string;
  labels: typeof LABELS;
  maxHeight: string;
  onInputValueChange: (query: string) => void;
  onOpenChange: () => void;
  open: true;
  searchScope: "deep";
} & ReturnType<typeof resolveExpansion> {
  return {
    ...resolveExpansion(context.mode, context),
    indicator: context.indicator,
    inline: true,
    inputValue: context.query,
    labels: LABELS,
    maxHeight: FACET_LIST_MAX_HEIGHT,
    onInputValueChange: context.setQuery,
    onOpenChange: NOTHING,
    open: true,
    searchScope: "deep",
  };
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
