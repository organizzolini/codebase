import { useCallback } from "react";

import { useTableCells } from "../use-table-cells/use-table-cells";

import { useGroupTreeLists } from "./hooks/use-group-tree-lists/use-group-tree-lists";
import { useLevelIcons } from "./hooks/use-level-icons/use-level-icons";
import { usePageGroups } from "./hooks/use-page-groups/use-page-groups";
import { useTableResetKey } from "./hooks/use-table-reset-key/use-table-reset-key";

import type { TableColumn } from "../../../components/layouts/layout-database-table/layout-database-table.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseTableGroupsResult } from "./use-table-groups.types";

// 🧩 Hook

/**
 * Counts each group's distinct column values, lists its ids, levels and first path, and keeps the groups the API listed.
 */
export function useTableGroups(): UseTableGroupsResult {
  // 🪝 Hooks
  const { formatCellTime, getTagCellEntries, isPositionColumn } =
    useTableCells();
  const { listFirstPath, listGroupIds, listGroupLevels } = useGroupTreeLists();
  const { getLevelIcons } = useLevelIcons();
  const { keepListedGroups } = usePageGroups();
  const { toResetKey } = useTableResetKey();

  // 🏗 Setup
  /**
   * Adds what one event shows in a column to a set.
   */
  const addCellValues = useCallback(
    (
      values: Set<string>,
      record: CalendarEventRecord,
      cell: Readonly<{ column: TableColumn; timeZone: string }>,
    ): void => {
      const { column, timeZone } = cell;

      if (column.kind === "tag") {
        for (const entry of getTagCellEntries(record, column.prefix ?? "")) {
          values.add(entry.label);
        }

        return;
      }

      values.add(
        column.kind === "duration"
          ? String(record.durationMinutes)
          : formatCellTime(
              column.kind === "start" ? record.start : record.end,
              timeZone,
            ),
      );
    },
    [formatCellTime, getTagCellEntries],
  );

  /**
   * Counts a column's distinct values among a group's events.
   */
  const countGroupValues = useCallback(
    (node: EventGroupNode, column: TableColumn, timeZone: string): number => {
      if (isPositionColumn(column)) {
        return 0;
      }

      if (column.kind === "name") {
        return node.count;
      }

      const values = new Set<string>();

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const record of node.events) {
        addCellValues(values, record, { column, timeZone });
      }

      values.delete("");

      return values.size;
    },
    [addCellValues, isPositionColumn],
  );

  /**
   * Counts distinct values per column, in column order.
   */
  const getGroupCounts = useCallback(
    (
      node: EventGroupNode,
      columns: readonly TableColumn[],
      timeZone: string,
    ): number[] => {
      const counts: number[] = [];

      for (const column of columns) {
        counts.push(countGroupValues(node, column, timeZone));
      }

      return counts;
    },
    [countGroupValues],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    countGroupValues,
    getGroupCounts,
    getLevelIcons,
    keepListedGroups,
    listFirstPath,
    listGroupIds,
    listGroupLevels,
    toResetKey,
  };
}
