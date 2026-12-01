import { createElement } from "react";

import {
  createTagPickModel,
  listBranchLeaves,
  toSplitItems,
} from "./query-cascader-split.utilities";
import {
  BOX_SELECTOR,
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
import type { MouseEvent, ReactNode } from "react";

// 🌎 Public Functions

/**
 * What a press and a change of values do: a press records whether it landed on a row's name, and a change on a branch's name goes to the name's handler in place of ticking or clearing it.
 */
export function createPressHandlers(
  context: Readonly<{
    items: readonly CascaderNode[];
    model: PickModel;
    onBranchName: ((value: string) => void) | undefined;
    onValueChange: (value: string[]) => void;
    pressed: { current: boolean };
  }>,
): {
  handlePress: (event: MouseEvent<HTMLDivElement>) => void;
  handleValueChange: (next: string[]) => void;
} {
  const { items, model, onBranchName, onValueChange, pressed } = context;

  return {
    handlePress: (event) => {
      pressed.current = isNamePress(event);
    },
    handleValueChange: (next) => {
      const named =
        pressed.current && onBranchName !== undefined
          ? findNamedBranch(items, next, model.shown)
          : undefined;

      pressed.current = false;

      if (named === undefined) {
        onValueChange(model.settle(next));
      } else {
        onBranchName?.(named);
      }
    },
  };
}

/**
 * The branch a press changed, when it has rows beneath it, between the values the list gives back and those it was shown.
 */
export function findNamedBranch(
  items: readonly CascaderNode[],
  next: readonly string[],
  shown: readonly string[],
): string | undefined {
  const changed = [...next, ...shown].find(
    (candidate) => next.includes(candidate) !== shown.includes(candidate),
  );
  const row =
    changed === undefined ? undefined : findCascaderItem(items, changed);

  return (row?.children ?? []).length > 0 ? row?.value : undefined;
}

/**
 * Whether a press landed on a row's name rather than its box.
 */
export function isNamePress(event: MouseEvent<HTMLDivElement>): boolean {
  return (
    event.target instanceof Element &&
    event.target.closest(BOX_SELECTOR) === null
  );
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
    selectable: ((node: CascaderNode) => boolean) | undefined;
    value: readonly string[];
  }>,
): PickModel {
  const selection = resolveSelectable(context.cascade, context.selectable);
  const canPick = (node: CascaderNode): boolean =>
    typeof selection === "function"
      ? selection(node)
      : selection === "any" || (node.children ?? []).length === 0;

  return context.branchSplit === true
    ? createTagPickModel({ canPick, value: context.value })
    : createPickModel(items, {
        branchBoxes: context.branchBoxes,
        canPick,
        selection,
        value: context.value,
      });
}

/**
 * The rows a list of several picks draws: the items, as round radios when it picks one, and with a split button on each parent when a branch's box is its own tag.
 */
export function toRowItems(
  items: readonly CascaderNode[],
  model: PickModel,
  context: Readonly<{
    branchSplit?: boolean | undefined;
    onValueChange: (value: string[]) => void;
    radio?: boolean | undefined;
    value: readonly string[];
  }>,
): CascaderNode[] {
  const rows = toRows(items, context.radio);

  return context.branchSplit === true
    ? toSplitItems(rows, {
        leaves: listBranchLeaves(items, model.isOffered),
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
