import { useCallback } from "react";

import type {
  SortingFacetInput,
  SortOrder,
} from "../../../../../../../../../../graphql/generated/operations";
import type { TableColumn } from "../../../../layout-database-table.types";
import type { HeaderActions } from "../../components/table-header-cell/table-header-cell.types";
import type {
  HeaderActionContext,
  SortTarget,
} from "../../table-column-head.types";
import type { UseSortColumnsResult } from "./use-sort-columns.types";

// 🧩 Hook

/**
 * Reads and writes the sorts a table's columns order by, and gives each column's sort actions.
 */
export function useSortColumns(): UseSortColumnsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The sort a column orders by: name, start, end, duration or its attribute; none for a column that cannot sort.
  const getColumnSort = useCallback(
    (column: TableColumn): SortTarget | undefined => {
      if (column.kind === "name") {
        return { field: "name" };
      }

      if (column.kind === "start" || column.kind === "end") {
        return { field: column.kind };
      }

      if (column.kind === "duration") {
        return { field: "duration" };
      }

      return column.kind === "attribute" ? { field: column.id } : undefined;
    },
    [],
  );

  // Whether a sort orders by the target.
  const isSameTarget = useCallback(
    (sort: SortingFacetInput, target: SortTarget): boolean =>
      sort.field === target.field,
    [],
  );

  // The sorts without the column's, or nothing when none are left.
  const clearColumnSort = useCallback(
    (
      sort: readonly SortingFacetInput[],
      column: TableColumn,
    ): SortingFacetInput[] | undefined => {
      const target = getColumnSort(column);
      const rest =
        target === undefined
          ? [...sort]
          : sort.filter((entry) => !isSameTarget(entry, target));

      return rest.length === 0 ? undefined : rest;
    },
    [getColumnSort, isSameTarget],
  );

  // The sorts with the column's put first in a direction, replacing its earlier entry.
  const setColumnSort = useCallback(
    (
      sort: readonly SortingFacetInput[],
      column: TableColumn,
      direction: SortOrder,
    ): SortingFacetInput[] => {
      const target = getColumnSort(column);

      if (target === undefined) {
        return [...sort];
      }

      return [
        { ...target, order: direction },
        ...sort.filter((entry) => !isSameTarget(entry, target)),
      ];
    },
    [getColumnSort, isSameTarget],
  );

  // The column's sort actions, each left out when it cannot apply.
  const createSortActions = useCallback(
    (
      column: TableColumn,
      context: Readonly<HeaderActionContext>,
    ): HeaderActions => {
      const { onSortChange, sort } = context;
      const target = getColumnSort(column);

      if (onSortChange === undefined || target === undefined) {
        return {};
      }

      const [primary] = sort;
      const isPrimary = primary !== undefined && isSameTarget(primary, target);

      return {
        onClearSort: isPrimary
          ? () => {
              onSortChange(target.field, (held) =>
                clearColumnSort(held, column),
              );
            }
          : undefined,
        onSort: (direction) => {
          onSortChange(target.field, (held) =>
            setColumnSort(held, column, direction),
          );
        },
      };
    },
    [clearColumnSort, getColumnSort, isSameTarget, setColumnSort],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    clearColumnSort,
    createSortActions,
    getColumnSort,
    isSameTarget,
    setColumnSort,
  };
}
