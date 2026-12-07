import { useQueryCascader } from "../../cascader/use-query-cascader/use-query-cascader";

import type { FacetMenu } from "../../../components/querying/query-bar/components/query-strip-facet/query-strip-facet.types";
import type { UseQueryCascaderResult } from "../../cascader/use-query-cascader/use-query-cascader.types";
import type {
  FacetMenuContext,
  TagsMenuContext,
  UseQueryStripFacetResult,
} from "./use-query-strip-facet.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives the menus a chip opens: a one-row chip's list with its row picked, and a several-tag chip's with its tags ticked.
 */
export function useQueryStripFacet(): UseQueryStripFacetResult {
  // 🪝 Hooks
  const { findAncestorValues, keepHiddenValues } = useQueryCascader();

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
  return { createFacetMenu, createTagsMenu, keepHiddenValues };
}

// 🔏 Private Functions

/**
 * The menu of a one-row chip: the whole list, its row picked, the newly picked row handed on.
 */
function toFacetMenu(
  items: readonly CascaderNode[],
  context: Readonly<FacetMenuContext>,
  findAncestorValues: UseQueryCascaderResult["findAncestorValues"],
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
 * The menu of a several-tag chip: the whole list, its tags ticked, a box press handed on.
 */
function toTagsMenu(
  items: readonly CascaderNode[],
  context: Readonly<TagsMenuContext>,
  findAncestorValues: UseQueryCascaderResult["findAncestorValues"],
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
