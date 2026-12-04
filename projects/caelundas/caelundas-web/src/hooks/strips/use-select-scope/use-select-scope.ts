import { useMemo } from "react";

import { DEFAULT_COLUMN_IDS } from "../../../components/calendar-display/calendar-table/calendar-table.constants";

import { useSelectRestrict } from "./hooks/use-select-restrict/use-select-restrict";

import type { EventFilterField } from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseSelectScopeResult } from "./use-select-scope.types";

// 🧩 Hook

/**
 * Restricts the filter, group and sort to the selected columns.
 */
export function useSelectScope(): UseSelectScopeResult {
  // 🪝 Hooks
  const {
    isDerivedFieldSelected,
    isTagSelected,
    restrictGroupFields,
    restrictSortKeys,
  } = useSelectRestrict();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The filter fields that fit a selected column. */
    const restrictFilterFields = (
      fields: readonly EventFilterField[],
      selected: readonly string[],
    ): EventFilterField[] => {
      const kept: EventFilterField[] = [];

      for (const field of fields) {
        const options =
          "options" in field && Array.isArray(field.options)
            ? (field.options as readonly { value: string }[])
            : [];
        const keep = field.id.startsWith("tag:")
          ? isTagSelected(
              field.id,
              options.map((option) => option.value),
              selected,
            )
          : isDerivedFieldSelected(field.id, selected);

        if (keep) {
          kept.push(field);
        }
      }

      return kept;
    };
    /** The ids of the columns the table shows: the link's. */
    const getSelectedColumnIds = (
      columns: readonly string[] | undefined,
    ): readonly string[] => {
      return columns === undefined || columns.length === 0
        ? DEFAULT_COLUMN_IDS
        : columns;
    };
    /** Whether a sort needs no column, or its column is offered. */
    const isSortOfColumn = (
      sort: GroupSort,
      keys: readonly string[],
      roots: readonly EventGroupField[],
    ): boolean => {
      if (sort.key === "metric") {
        return true;
      }

      if (sort.key !== "tag") {
        return keys.includes(sort.key);
      }

      return roots.some(
        (root) =>
          root.id === sort.tag ||
          root.nodes.some((node) => node.id === sort.tag),
      );
    };
    /** The sorts left once columns are unselected, the Tags sort always. */
    const dropHiddenSorts = (
      sorts: readonly GroupSort[] | undefined,
      selected: readonly string[],
      fields: readonly EventGroupField[],
    ): readonly GroupSort[] | undefined => {
      if (sorts === undefined) {
        return undefined;
      }

      const keys = restrictSortKeys(selected);
      const roots = restrictGroupFields(fields, selected);
      const kept: GroupSort[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const sort of sorts) {
        if (isSortOfColumn(sort, keys, roots)) {
          kept.push(sort);
        }
      }

      if (kept.length === sorts.length) {
        return sorts;
      }

      return kept.length === 0 ? undefined : kept;
    };

    return {
      dropHiddenSorts,
      getSelectedColumnIds,
      isTagSelected,
      restrictFilterFields,
      restrictGroupFields,
      restrictSortKeys,
    };
  }, [
    restrictSortKeys,
    restrictGroupFields,
    isTagSelected,
    isDerivedFieldSelected,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
