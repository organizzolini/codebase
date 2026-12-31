import { useMemo } from "react";

import { useRangeNavigation } from "../../../../../../hooks/use-range-navigation/use-range-navigation";
import { useTableGroupRow } from "../use-table-group-row/use-table-group-row";

import type { UseTableRowsResult } from "../use-table-rows/use-table-rows.types";
import type {
  UseLayoutDatabaseTableOptions,
  UseLayoutDatabaseTableResult,
} from "./use-layout-database-table.types";

// 🧩 Hook

/**
 * Gives the table its group colors, and titles its days to the toolbar.
 */
export function useLayoutDatabaseTable(
  options: UseLayoutDatabaseTableOptions,
  { rows }: Readonly<Pick<UseTableRowsResult, "rows">>,
): UseLayoutDatabaseTableResult {
  const {
    anchor,
    groupColors,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
  } = options;

  // 🪝 Hooks
  const { createRowColors } = useTableGroupRow();
  useRangeNavigation({
    anchor,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
  });
  const nodeColors = useMemo(
    () => createRowColors(rows, groupColors),
    [groupColors, rows, createRowColors],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { nodeColors };
}
