import { useQueryMenuItems } from "../../query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items";

import type { QueryFacetButtonProperties } from "../../../components/controls/query-strip/components/query-facet/components/query-facet-button/query-facet-button";
import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
  QueryMenuModel,
} from "../../../components/controls/query-strip/query-strip.types";
import type { FacetMenu } from "../../../components/querying/query-bar/components/query-strip-facet/query-strip-facet.types";
import type { UseQueryMenuItemsResult } from "../../query/use-query-menu-tree/hooks/use-query-menu-items/use-query-menu-items.types";
import type {
  FacetMenuContext,
  TagsMenuContext,
  UseQueryStripFacetResult,
} from "./use-query-strip-facet.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Gives the menus a chip opens: a one-row chip's list with its row picked, and a several-tag chip's with its tags ticked.
 */
export function useQueryStripFacet(): UseQueryStripFacetResult {
  // 🪝 Hooks
  const { findAncestorValues, keepHiddenValues } = useQueryMenuItems();

  // 🏗 Setup

  // 💪 Handlers
  const createFacetMenu: UseQueryStripFacetResult["createFacetMenu"] = (
    items,
    context,
  ) => toFacetMenu(items, context, findAncestorValues);
  const createTagsMenu: UseQueryStripFacetResult["createTagsMenu"] = (
    items,
    context,
  ) => toTagsMenu(items, context, findAncestorValues);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    createFacetMenu,
    createMenuModel: toMenuModel,
    createPanel: toPanel,
    createSegmentButton: toSegmentButton,
    createTagsMenu,
    keepHiddenValues,
  };
}

// 🔏 Private Functions

/**
 * The menu of a one-row chip: the whole list, its row picked, the newly picked row handed on.
 */
function toFacetMenu(
  items: readonly CascaderNode[],
  context: Readonly<FacetMenuContext>,
  findAncestorValues: UseQueryMenuItemsResult["findAncestorValues"],
): FacetMenu {
  return {
    // The branches above the picked row open too, so what is picked shows.
    defaultExpanded: [
      ...new Set([
        ...(context.defaultExpanded ?? []),
        ...findAncestorValues(items, context.value),
      ]),
    ],
    items,
    onValueChange: (next) => {
      // The list hands back every value it was given along with the new one.
      const picked = next.find((value) => !context.value.includes(value));

      if (picked !== undefined) {
        context.onPick(picked);
      }
    },
    relationSelection: context.relationSelection,
    selectable: context.selectable,
    value: context.value,
    verb: context.verb,
  };
}

/**
 * A chip's menu as the props of the tree it opens: boxes and tags for a several-tag menu, round radios for a one-row one.
 */
function toMenuModel(menu: FacetMenu, placeholder: string): QueryMenuModel {
  const many = menu.many === true;

  return {
    branchBoxes: many,
    branchTags: many,
    cascade: false,
    defaultExpanded: menu.defaultExpanded,
    items: menu.items,
    onValueChange: menu.onValueChange,
    parentBoxes: true,
    placeholder,
    radio: !many,
    relationSelection: menu.relationSelection,
    selectable: menu.selectable,
    value: menu.value,
    verb: menu.verb,
  };
}

/**
 * What a button opens: a panel as given, or what a function draws once handed a way to close it.
 */
function toPanel(
  panel: QueryFacetSegmentModel["panel"],
  close: () => void,
): ReactNode {
  return typeof panel === "function" ? panel(close) : panel;
}

/**
 * The button of a facet or segment: its label, or for an icon-only one the label as its name; a press runs its handler.
 */
function toSegmentButton(
  model: Readonly<
    Pick<
      QueryFacetModel,
      "className" | "icon" | "iconOnly" | "label" | "onPress" | "title"
    >
  >,
): QueryFacetButtonProperties {
  const { className, icon, iconOnly, label, onPress, title } = model;

  return {
    ...(className === undefined ? {} : { className }),
    icon,
    label: iconOnly === true ? "" : label,
    title,
    ...(iconOnly === true
      ? { "aria-label": label, className: "w-8 px-0", size: "icon-sm" as const }
      : {}),
    ...(onPress === undefined ? {} : { onClick: onPress }),
  };
}

/**
 * The menu of a several-tag chip: the whole list, its tags ticked, a box press handed on.
 */
function toTagsMenu(
  items: readonly CascaderNode[],
  context: Readonly<TagsMenuContext>,
  findAncestorValues: UseQueryMenuItemsResult["findAncestorValues"],
): FacetMenu {
  return {
    // The branches above the ticked rows open too, so what is ticked shows.
    defaultExpanded: [
      ...new Set([
        ...(context.defaultExpanded ?? []),
        ...findAncestorValues(items, context.value),
      ]),
    ],
    items,
    many: true,
    onValueChange: context.onPick,
    selectable: context.selectable,
    value: context.value,
    verb: context.verb,
  };
}
