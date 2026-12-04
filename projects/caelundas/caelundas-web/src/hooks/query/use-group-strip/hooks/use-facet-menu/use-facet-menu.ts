import { useMemo } from "react";

import { useQueryCascader } from "../../../../cascader/use-query-cascader/use-query-cascader";

import type { FacetMenu } from "../../../../../components/calendar-query/calendar-group-strip/components/facet-chip-menu/facet-chip-menu.types";
import type { UseFacetMenuResult } from "./use-facet-menu.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the menus of a facet chip and of the tags chip.
 */
export function useFacetMenu(): UseFacetMenuResult {
  // 🪝 Hooks
  const { findAncestorValues } = useQueryCascader();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The menu of a several-tag chip: the whole list, its tags ticked.
     */
    const createTagsMenu = (
      items: readonly CascaderNode[],
      context: Readonly<{
        defaultExpanded?: readonly string[] | undefined;
        onPick: (ticked: string[]) => void;
        selectable?: ((node: CascaderNode) => boolean) | undefined;
        value: readonly string[];
      }>,
    ): FacetMenu => {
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
      };
    };
    /**
     * The menu of a one-row chip: the whole list, its row picked.
     */
    const createFacetMenu = (
      items: readonly CascaderNode[],
      context: Readonly<{
        defaultExpanded?: readonly string[] | undefined;
        onPick: (picked: string) => void;
        selectable?: ((node: CascaderNode) => boolean) | undefined;
        value: readonly string[];
      }>,
    ): FacetMenu => {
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
        selectable: context.selectable,
        value: context.value,
      };
    };

    return { createFacetMenu, createTagsMenu };
  }, [findAncestorValues]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
