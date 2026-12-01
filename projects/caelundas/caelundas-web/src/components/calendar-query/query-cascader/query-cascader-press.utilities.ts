import { createElement } from "react";

import { toParentItems } from "./query-cascader-parent.utilities";
import {
  createTagPickModel,
  listBranchLeaves,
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

import type { PickModel } from "./query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🌎 Public Functions

/**
 * What a change of values does: the picks as the model settles them, with the picks of parents kept, which the list cannot change when a parent only opens.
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
 * How the list reads and settles its picks: a branch's box being its own tag with a split button for its leaves, branch boxes over the rows that can be picked, or the picks as they are.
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
 * The rows a list of several picks draws: the items, as round radios when it picks one, with a box on each parent when parents have boxes, and a split button on each parent when a branch's box is its own tag.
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
    // A branch box with no split button is only the leaves' own, never a pick.
    const derived = context.branchBoxes === true && !split;

    return toParentItems(rows, {
      boxPicksLeaves: derived,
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
 * The label of each row that cannot be ticked, drawn grayed and `aria-disabled` as the event menu draws its disabled rows; a row that can be ticked keeps the list's own label.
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
