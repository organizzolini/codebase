import { useCallback } from "react";

import type {
  HeaderActionContext,
  SortTarget,
} from "../../../../../components/layouts/layout-database-table/components/table-column-heads/table-column-heads.types";
import type { HeaderActions } from "../../../../../components/layouts/layout-database-table/components/table-header-cell/table-header-cell.types";
import type { TableColumn } from "../../../../../components/layouts/layout-database-table/layout-database-table.types";
import type { QuerySortLevel } from "../../../../../components/querying/query-bar/components/sort-strip/sort-strip.types";
import type { SortDirection } from "../../../../../graphql/generated/operations";
import type { UseSortColumnsResult } from "./use-sort-columns.types";

// 🧩 Hook

/**
 * Reads and writes the sorts a table's columns order by, and gives each column's sort actions.
 */
export function useSortColumns(): UseSortColumnsResult {
  // 🪝 Hooks

  // 🏗 Setup
  // The sort a column orders by: name, start, end, duration or its tag; none for a column that cannot sort.
  const getColumnSort = useCallback(
    (column: TableColumn): SortTarget | undefined => {
      if (column.kind === "name") {
        return { sortKey: "NAME" };
      }

      if (column.kind === "start" || column.kind === "end") {
        return { sortKey: column.kind === "start" ? "START" : "END" };
      }

      if (column.kind === "duration") {
        return { sortKey: "DURATION" };
      }

      return column.kind === "tag"
        ? { sortKey: "TAG", tag: column.id }
        : undefined;
    },
    [],
  );

  // Whether a sort orders by the target.
  const isSameTarget = useCallback(
    (sort: QuerySortLevel, target: SortTarget): boolean =>
      sort.sortKey === target.sortKey && sort.tag === target.tag,
    [],
  );

  // The sorts without the column's, or nothing when none are left.
  const clearColumnSort = useCallback(
    (
      sort: readonly QuerySortLevel[],
      column: TableColumn,
    ): QuerySortLevel[] | undefined => {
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
      sort: readonly QuerySortLevel[],
      column: TableColumn,
      direction: SortDirection,
    ): QuerySortLevel[] => {
      const target = getColumnSort(column);

      if (target === undefined) {
        return [...sort];
      }

      return [
        { ...target, sortDirection: direction },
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
              onSortChange(clearColumnSort(sort, column));
            }
          : undefined,
        onSort: (direction) => {
          onSortChange(setColumnSort(sort, column, direction));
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
