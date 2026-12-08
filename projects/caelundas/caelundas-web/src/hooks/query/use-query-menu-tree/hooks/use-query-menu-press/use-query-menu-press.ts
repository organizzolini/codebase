import {
  FACET_LIST_MAX_HEIGHT,
  LABELS,
  NOTHING,
} from "../../../../../components/controls/query-cascader/query-cascader.constants";
import { useQueryMenuItems } from "../use-query-menu-items/use-query-menu-items";

import { useQueryMenuParent } from "./hooks/use-query-menu-parent/use-query-menu-parent";
import { useQueryMenuPicks } from "./hooks/use-query-menu-picks/use-query-menu-picks";

import type { PickModel } from "../../../../../components/controls/query-cascader/query-cascader.types";
import type {
  CascaderTools,
  SharedProperties,
  UseQueryMenuPressResult,
} from "./use-query-menu-press.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives what a list does when a pick changes, and how its rows, picks and settings are read.
 */
export function useQueryMenuPress(): UseQueryMenuPressResult {
  // 🪝 Hooks
  const tools = {
    ...useQueryMenuItems(),
    ...useQueryMenuPicks(),
    ...useQueryMenuParent(),
  };

  // 🏗 Setup

  // 💪 Handlers
  /**
   * What a change of values does: picks as the model settles them, parents' picks kept.
   */
  function createPressHandlers(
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
          parentBoxes === true
            ? keepPicks(tools.findCascaderItem, {
                items,
                previous: value,
                settled,
              })
            : settled,
        );
      },
    };
  }

  const keepParentPicks = (
    settled: readonly string[],
    previous: readonly string[],
    items: readonly CascaderNode[],
  ): string[] =>
    keepPicks(tools.findCascaderItem, { items, previous, settled });
  const toPickModel = (
    items: readonly CascaderNode[],
    context: Parameters<typeof buildPickModel>[2],
  ): PickModel => buildPickModel(tools, items, context);
  const toRowItems = (
    items: readonly CascaderNode[],
    model: PickModel,
    context: Omit<Parameters<typeof buildRowItems>[2], "model">,
  ): CascaderNode[] => buildRowItems(tools, items, { ...context, model });
  const toSharedProperties = (
    context: Parameters<typeof buildSharedProperties>[1],
  ): SharedProperties => buildSharedProperties(tools.resolveExpansion, context);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createPressHandlers,
    createTagPickModel,
    keepParentPicks,
    listBranchRelations: tools.listBranchRelations,
    toBoxState: tools.toBoxState,
    toggleParentBox: tools.toggleParentBox,
    toPickModel,
    toRowItems,
    toSharedProperties,
  };
}

// 🔏 Private Functions

/**
 * How the list reads and settles picks: a branch box as its own tag or its leaves, or plain.
 */
function buildPickModel(
  tools: Pick<CascaderTools, "createPickModel" | "resolveSelectable">,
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
  const selection = tools.resolveSelectable(
    context.cascade,
    context.selectable,
  );
  const canPick = (node: CascaderNode): boolean =>
    typeof selection === "function"
      ? selection(node)
      : selection === "any" || (node.children ?? []).length === 0;
  const model =
    context.branchTags === true
      ? createTagPickModel({ canPick, value: context.value })
      : tools.createPickModel(items, {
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
function buildRowItems(
  tools: Pick<CascaderTools, "toParentItems" | "toRows" | "withNodeMenus">,
  items: readonly CascaderNode[],
  context: Readonly<{
    branchBoxes?: boolean | undefined;
    branchTags?: boolean | undefined;
    model: PickModel;
    onValueChange: (value: string[]) => void;
    parentBoxes?: boolean | undefined;
    radio?: boolean | undefined;
    relationSelection?:
      | undefined
      | { onValueChange: (value: string[]) => void; value: readonly string[] };
    value: readonly string[];
    verb?: string | undefined;
  }>,
): CascaderNode[] {
  const rows = tools.toRows(items, context.radio);
  // A branch box with no tag of its own is no pick of its own.
  const derived = context.branchBoxes === true && context.branchTags !== true;
  const picked =
    context.parentBoxes === true
      ? tools.toParentItems(rows, {
          canPick: derived ? () => false : context.model.isOffered,
          onValueChange: context.onValueChange,
          value: context.value,
        })
      : rows;

  return tools.withNodeMenus(picked, items, context);
}

/**
 * The properties every cascader of the list shares: its expansion, its search and its fixed settings.
 */
function buildSharedProperties(
  resolveExpansion: CascaderTools["resolveExpansion"],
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
): SharedProperties {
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

/**
 * How a multi-pick list settles picks when a branch box is its own tag: a press ticks only that row; disabled branches only open.
 */
function createTagPickModel(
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
function keepPicks(
  findCascaderItem: CascaderTools["findCascaderItem"],
  picks: Readonly<{
    items: readonly CascaderNode[];
    previous: readonly string[];
    settled: readonly string[];
  }>,
): string[] {
  const { items, previous, settled } = picks;

  const kept = previous.filter(
    (value) =>
      !settled.includes(value) &&
      (findCascaderItem(items, value)?.children ?? []).length > 0,
  );

  return [...settled, ...kept];
}
