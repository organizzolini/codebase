import { useMemo } from "react";

import { LibrarySortDirection } from "../../../../../../../../graphql/generated/operations";
import {
  LIBRARY_SORT_FIELDS,
  LIBRARY_SORT_OPTIONS,
} from "../../library-sort.constants";

import type { LibrarySortField } from "../../../../../../../../graphql/generated/operations";
import type { LibrarySortEntry } from "../../../../../../library-page.types";
import type { LibrarySortDescription } from "../../library-sort.types";
import type { UseLibrarySortResult } from "./use-library-sort.types";

// 🧩 Hook

/**
 * Words, flips, orders and toggles the library's sorts.
 */
export function useLibrarySort(): UseLibrarySortResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Adds an attribute as the last sort, or removes it. */
    const toggleSort = (
      sorts: readonly LibrarySortEntry[],
      field: LibrarySortField,
    ): LibrarySortEntry[] => {
      return sorts.some((entry) => entry.field === field)
        ? sorts.filter((entry) => entry.field !== field)
        : [...sorts, { direction: LibrarySortDirection.Asc, field }];
    };
    /**
     * The sorts in the order the fields are given, dropping a sort the order leaves out and a field not sorted.
     */
    const reorderSorts = (
      sorts: readonly LibrarySortEntry[],
      order: readonly string[],
    ): LibrarySortEntry[] => {
      return order.flatMap((value) => {
        const target = LIBRARY_SORT_FIELDS.get(value);
        const entry = sorts.find(({ field }) => field === target);

        return entry === undefined ? [] : [entry];
      });
    };
    /** Reverses one attribute's sort direction, leaving the order alone. */
    const flipSort = (
      sorts: readonly LibrarySortEntry[],
      field: LibrarySortField,
    ): LibrarySortEntry[] => {
      return sorts.map((entry) =>
        entry.field === field
          ? {
              direction:
                entry.direction === LibrarySortDirection.Asc
                  ? LibrarySortDirection.Desc
                  : LibrarySortDirection.Asc,
              field,
            }
          : entry,
      );
    };
    /**
     * The icon and wording of a sort's attribute, wording falling back to the field.
     */
    const describeSort = (sort: LibrarySortField): LibrarySortDescription => {
      const option = LIBRARY_SORT_OPTIONS.find(({ field }) => field === sort);

      return { icon: option?.icon, label: option?.label ?? sort };
    };

    return { describeSort, flipSort, reorderSorts, toggleSort };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
