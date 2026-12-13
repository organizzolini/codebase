import { useLayoutEffect, useMemo, useRef as useReference } from "react";

import { useTableRows } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows";
import { useTableGroupRow } from "../use-table-group-row/use-table-group-row";
import { useTableNavigation } from "../use-table-navigation/use-table-navigation";
import { useTable } from "../use-table/use-table";

import { useTableSticky } from "./hooks/use-table-sticky/use-table-sticky";

import type {
  UseLayoutDatabaseTableData,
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
  data: UseLayoutDatabaseTableData,
): UseLayoutDatabaseTableResult {
  const {
    anchor,
    colorOf,
    events,
    firstPosition,
    groupColors,
    grouping,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
  } = options;
  const { columns, levels, open } = data;

  // 🪝 Hooks
  const { createRowColors } = useTableGroupRow();
  const { clipUnderStickyStack } = useTableSticky();
  const { getTableWidth } = useTable();
  useTableNavigation({
    anchor,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
  });
  const { levelIcons, more, rows, toggle } = useTableRows(
    { colorOf, events, firstPosition, grouping },
    { levels, open },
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
    levelIcons,
    more,
    nodeColors,
    rows,
    syncScroll,
    tableStyle,
    toggle,
  };
}
