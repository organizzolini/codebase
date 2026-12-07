import { createElement, useMemo } from "react";

import { useFilterFields } from "./hooks/use-filter-fields/use-filter-fields";
import { useFilterQuery } from "./hooks/use-filter-query/use-filter-query";

import type { LibraryFilterParameters } from "../../../components/library/library-grid/library-grid.types";
import type { LibraryOption } from "../../../components/library/library-sort/components/library-option-menu/library-option-menu.types";
import type { UseLibraryToolbarResult } from "./use-library-toolbar.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the library toolbar's filter fields, items and queries.
 */
export function useLibraryToolbar(): UseLibraryToolbarResult {
  // 🪝 Hooks
  const { createLibraryFilterFields } = useFilterFields();

  const { toFilterParameters, toFilterQuery } = useFilterQuery();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The options as the cascader's nodes, an option's icon drawn as its node's.
     */
    const toCascaderItems = (
      options: readonly LibraryOption[],
    ): CascaderNode[] => {
      return options.map(({ children, icon, label, value }) => ({
        icon: createElement(icon, { "aria-hidden": true }),
        label,
        value,
        ...(children === undefined
          ? {}
          : { children: toCascaderItems(children) }),
      }));
    };
    /**
     * Whether two sets of filters ask the library the same thing.
     */
    const isSameFilters = (
      left: Readonly<LibraryFilterParameters>,
      right: Readonly<LibraryFilterParameters>,
    ): boolean => {
      return JSON.stringify(left) === JSON.stringify(right);
    };

    return {
      createLibraryFilterFields,
      isSameFilters,
      toCascaderItems,
      toFilterParameters,
      toFilterQuery,
    };
  }, [toFilterQuery, toFilterParameters, createLibraryFilterFields]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
