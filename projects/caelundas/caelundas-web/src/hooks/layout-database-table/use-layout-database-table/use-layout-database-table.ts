import { useLayoutEffect, useMemo, useRef as useReference } from "react";

import {
  GROUP_COLUMN,
  NO_COLUMNS,
  NUMBER_COLUMN,
} from "../../../components/layouts/layout-database-table/layout-database-table.constants";
import { useTableGroupRow } from "../use-table-group-row/use-table-group-row";
import { useTableNavigation } from "../use-table-navigation/use-table-navigation";
import { useTable } from "../use-table/use-table";

import { useTableSticky } from "./hooks/use-table-sticky/use-table-sticky";

import type {
  UseLayoutDatabaseTableOptions,
  UseLayoutDatabaseTableResult,
} from "./use-layout-database-table.types";
import type { UIEvent } from "react";

// 🧩 Hook

/**
 * Gives the table its columns, rows and group colors, and keeps its head and sticky rows in step with its body.
 */
export function useLayoutDatabaseTable(
  options: UseLayoutDatabaseTableOptions,
): UseLayoutDatabaseTableResult {
  const {
    anchor,
    columns: columnIds = NO_COLUMNS,
    fields,
    groupColors,
    grouping,
    lastDay,
    onNavigationChange,
    onRangeChange,
    tableRows,
    timeZone,
  } = options;
  const { rows } = tableRows;

  // 🪝 Hooks
  const { createRowColors } = useTableGroupRow();
  const { clipUnderStickyStack } = useTableSticky();
  const { getTableWidth, resolveColumns } = useTable();
  useTableNavigation({
    anchor,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
  });
  const grouped = grouping.length > 0;
  const columns = useMemo(
    () => [
      grouped ? GROUP_COLUMN : NUMBER_COLUMN,
      ...resolveColumns(columnIds, fields),
    ],
    [columnIds, fields, grouped, resolveColumns],
  );
  const nodeColors = useMemo(
    () => createRowColors(rows, groupColors),
    [groupColors, rows, createRowColors],
  );

  // 🏗 Setup
  const headReference = useReference<HTMLDivElement>(null);
  const bodyReference = useReference<HTMLDivElement>(null);
  const tableStyle = { width: getTableWidth(columns) };

  // 💪 Handlers
  const syncScroll = (event: UIEvent<HTMLDivElement>): void => {
    if (headReference.current !== null) {
      headReference.current.scrollLeft = event.currentTarget.scrollLeft;
    }

    clipUnderStickyStack(event.currentTarget);
  };

  // ♻️ Lifecycle
  useLayoutEffect(() => {
    clipUnderStickyStack(bodyReference.current);
  }, [bodyReference, columns, rows, clipUnderStickyStack]);

  // 🎁 Result
  return {
    bodyReference,
    columns,
    headReference,
    nodeColors,
    syncScroll,
    tableStyle,
  };
}
