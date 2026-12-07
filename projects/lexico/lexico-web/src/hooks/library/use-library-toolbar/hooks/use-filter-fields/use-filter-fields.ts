import { createElement, useMemo } from "react";

import {
  LIBRARY_ERA_OPTIONS,
  LIBRARY_FACET_FILTERS,
  LIBRARY_FILTER_ICONS,
  LIBRARY_LIST_OPERATORS,
  LIBRARY_RANGE_FILTERS,
  LIBRARY_RANGE_OPERATORS,
} from "../../../../../components/library/library-toolbar/library-toolbar.constants";

import type {
  LibraryFacetKey,
  LibraryFacetsResult,
  LibraryFilterKey,
} from "../../../../../components/library/library-toolbar/library-toolbar.types";
import type { UseFilterFieldsResult } from "./use-filter-fields.types";
import type { FilterField, FilterOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🧩 Hook

/**
 * Builds the fields the library's Filter menu offers.
 */
export function useFilterFields(): UseFilterFieldsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The icon of a filter, the same one its Sort counterpart wears.
     */
    const toIcon = (key: LibraryFilterKey): ReactNode => {
      return createElement(LIBRARY_FILTER_ICONS[key], { "aria-hidden": true });
    };
    /**
     * The filter field's picks as option rows, each with its text count.
     */
    const toFacetOptions = (
      facets: LibraryFacetsResult,
      facet: LibraryFacetKey,
    ): { description: string; label: string; value: string }[] => {
      return facets[facet].map(({ count, value }) => ({
        description: `${String(count)} ${count === 1 ? "text" : "texts"}`,
        label: value,
        value,
      }));
    };
    /** The fields the Filter menu offers; fields in use are disabled. */
    const createLibraryFilterFields = (
      facets: LibraryFacetsResult,
      used: ReadonlySet<string>,
    ): FilterField[] => {
      const range = (key: LibraryFilterKey, label: string): FilterField => ({
        disabled: used.has(key),
        icon: toIcon(key),
        id: key,
        label,
        operators: LIBRARY_RANGE_OPERATORS,
        type: "range",
      });
      const list = (
        key: LibraryFilterKey,
        label: string,
        options: FilterOption[],
      ): FilterField => ({
        disabled: used.has(key),
        icon: toIcon(key),
        id: key,
        label,
        operators: LIBRARY_LIST_OPERATORS,
        options,
        type: "multiselect",
      });
      const [authorYears, ...otherRanges] = LIBRARY_RANGE_FILTERS.map(
        ({ key, label }) => range(key, label),
      );

      return [
        list("eras", "Era", [...LIBRARY_ERA_OPTIONS]),
        ...(authorYears ? [authorYears] : []),
        ...LIBRARY_FACET_FILTERS.map(({ facet, label }) =>
          list(facet, label, toFacetOptions(facets, facet)),
        ),
        ...otherRanges,
      ];
    };

    return { createLibraryFilterFields };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
