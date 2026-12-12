import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef as useReference,
} from "react";

import {
  GROUP_COLUMN,
  NO_COLUMNS,
  NUMBER_COLUMN,
} from "../../../components/layouts/layout-database-table/layout-database-table.constants";
import { createEventGroupFields } from "../../../components/querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";
import { useTableRows } from "../../query/use-group-query/hooks/use-table-rows/use-table-rows";
import { useTableGroupRow } from "../use-table-group-row/use-table-group-row";
import { useTableSticky } from "../use-table-sticky/use-table-sticky";
import { useTable } from "../use-table/use-table";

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
    events,
    facets,
    firstPosition,
    groupColors,
    grouping,
    groupOrder,
    lastDay,
    onNavigationChange,
    onRangeChange,
    sort,
    timeZone,
  } = options;

  // 🪝 Hooks
  const { createRowColors } = useTableGroupRow();
  const { clipUnderStickyStack } = useTableSticky();
  const { createTableNavigation, getTableWidth, resolveColumns } = useTable();
  const grouped = grouping.length > 0;
  const { columns, fields } = useMemo(() => {
    const groupFields = createEventGroupFields(facets);
    const picked = resolveColumns(columnIds, groupFields);

    return {
      columns: [grouped ? GROUP_COLUMN : NUMBER_COLUMN, ...picked],
      fields: groupFields,
    };
  }, [columnIds, facets, grouped, resolveColumns]);
  const { levelIcons, more, rows, toggle } = useTableRows({
    anchor,
    events,
    fields,
    firstPosition,
    grouping,
    groupOrder,
    lastDay,
    sort,
    timeZone,
  });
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

  useEffect(() => {
    onNavigationChange(
      createTableNavigation({ anchor, lastDay, onRangeChange, timeZone }),
    );
  }, [
    anchor,
    lastDay,
    onNavigationChange,
    onRangeChange,
    timeZone,
    createTableNavigation,
  ]);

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
