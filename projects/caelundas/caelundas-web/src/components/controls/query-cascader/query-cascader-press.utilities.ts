import { createElement } from "react";

import {
  toParentItems,
  withNodeMenus,
} from "./query-cascader-parent.utilities";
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
 * How the list reads and settles picks: a branch box as its own tag or its leaves, or plain.
 */
export function toPickModel(
  items: readonly CascaderNode[],
  context: Readonly<{
    branchBoxes: boolean | undefined;
    branchTags: boolean | undefined;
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
    context.branchTags === true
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
 * The rows of a multi-pick list: radios for one pick, parent boxes, counts and menus as configured.
 */
export function toRowItems(
  items: readonly CascaderNode[],
  model: PickModel,
  context: Readonly<{
    branchBoxes?: boolean | undefined;
    branchTags?: boolean | undefined;
    onValueChange: (value: string[]) => void;
    parentBoxes?: boolean | undefined;
    radio?: boolean | undefined;
    value: readonly string[];
    verb?: string | undefined;
  }>,
): CascaderNode[] {
  const rows = toRows(items, context.radio);
  // A branch box with no tag of its own is no pick of its own.
  const derived = context.branchBoxes === true && context.branchTags !== true;
  const picked =
    context.parentBoxes === true
      ? toParentItems(rows, {
          canPick: derived ? () => false : model.isOffered,
          onValueChange: context.onValueChange,
          value: context.value,
        })
      : rows;

  return withNodeMenus(picked, items, { ...context, model });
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
