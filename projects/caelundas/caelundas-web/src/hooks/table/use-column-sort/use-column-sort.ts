import { useMemo } from "react";

import type { TableColumn } from "../../../components/calendar-display/calendar-table/calendar-table.types";
import type { SortTarget } from "../../../components/calendar-display/calendar-table/components/table-column-heads/table-column-heads.types";
import type { GroupSort } from "../../../components/calendar-query/calendar-group-strip/components/event-group-tree/event-group-tree.types";
import type { UseColumnSortResult } from "./use-column-sort.types";

// 🧩 Hook

/**
 * Reads and rewrites the sorts a table column orders by.
 */
export function useColumnSort(): UseColumnSortResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const isSameTarget = (sort: GroupSort, target: SortTarget): boolean =>
      sort.key === target.key && sort.tag === target.tag;
    const getColumnSort = (column: TableColumn): SortTarget | undefined => {
      if (column.kind === "name") {
        return { key: "name" };
      }

      if (column.kind === "start" || column.kind === "end") {
        return { key: column.kind };
      }

      if (column.kind === "duration") {
        return { key: "duration" };
      }

      return column.kind === "tag" ? { key: "tag", tag: column.id } : undefined;
    };
    const clearColumnSort = (
      sort: readonly GroupSort[],
      column: TableColumn,
    ): GroupSort[] | undefined => {
      const target = getColumnSort(column);
      const rest =
        target === undefined
          ? [...sort]
          : sort.filter((entry) => !isSameTarget(entry, target));

      return rest.length === 0 ? undefined : rest;
    };
    const getSortDirection = (
      sort: readonly GroupSort[],
      column: TableColumn,
    ): "asc" | "desc" | undefined => {
      const target = getColumnSort(column);
      const [primary] = sort;

      return target !== undefined &&
        primary !== undefined &&
        isSameTarget(primary, target)
        ? primary.direction
        : undefined;
    };
    const setColumnSort = (
      sort: readonly GroupSort[],
      column: TableColumn,
      direction: "asc" | "desc",
    ): GroupSort[] => {
      const target = getColumnSort(column);

      if (target === undefined) {
        return [...sort];
      }

      return [
        { ...target, direction },
        ...sort.filter((entry) => !isSameTarget(entry, target)),
      ];
    };

    return {
      clearColumnSort,
      getColumnSort,
      getSortDirection,
      setColumnSort,
    };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
