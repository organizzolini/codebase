import { LayoutGroupsError } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { useGroupLevels } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/use-group-levels";
import { useLayoutOpen } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { LayoutDatabaseTableSkeleton } from "../../../../../layouts-skeleton/components/layout-database-table-skeleton/layout-database-table-skeleton";

import { TableBodyRows } from "./components/table-body-rows/table-body-rows";
import { TableHeadStrip } from "./components/table-head-strip/table-head-strip";
import { useLayoutDatabaseTable } from "./hooks/use-layout-database-table/use-layout-database-table";
import { useTableColumns } from "./hooks/use-table-columns/use-table-columns";
import { useTableRows } from "./hooks/use-table-rows/use-table-rows";

import type { TableLayoutProperties } from "./layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The table's query, columns and handlers, and its class name.
 */
export interface LayoutDatabaseTableProperties extends TableLayoutProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the events as a table, a row each with the columns picked, nested under groups that open and close.
 */
export function LayoutDatabaseTable(
  properties: Readonly<LayoutDatabaseTableProperties>,
): ReactNode {
  const {
    className,
    grouping,
    onColumnsChange,
    onSortChange,
    sort,
    timeZone,
    tree,
  } = properties;

  // 🪝 Hooks
  // The loader read the tree; only the levels a group opens are read here, at the top, so the stack of a read stays shallow beneath the table.
  const { columns } = useTableColumns(properties);
  const open = useLayoutOpen();
  const levels = useGroupLevels(tree, open.read, open.prune);
  useLayoutSync({ levels, open, query: tree?.query });
  const tableRows = useTableRows(properties, { levels, open });
  const { levelIcons, more, rows, toggle } = tableRows;
  const { bodyReference, headReference, nodeColors, syncScroll } =
    useLayoutDatabaseTable(properties, { columns, tableRows });

  // 🏗 Setup

  // 💪 Handlers
  // ♻️ Lifecycle

  // 🏁 Early Returns
  // A grouped table is loading until the load's tree lands.
  if (grouping.levels.length > 0 && tree === null) {
    return (
      <div
        aria-busy="true"
        className={className}
        data-testid="layout-database-table"
      >
        <LayoutDatabaseTableSkeleton />
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-database-table"
    >
      <div className="flex h-full flex-col border-t">
        <LayoutGroupsError
          error={levels.error}
          onRetry={levels.retry}
          subject="table"
        />
        <TableHeadStrip
          className="contents"
          columns={columns}
          onColumnsChange={onColumnsChange}
          onSortChange={onSortChange}
          scrollReference={headReference}
          sort={sort}
        />
        <div
          ref={bodyReference}
          className="min-h-0 flex-1 overflow-auto [&>div>div]:overflow-visible"
          data-testid="calendar-table-body"
          onScroll={syncScroll}
        >
          <TableBodyRows
            columns={columns}
            levelIcons={levelIcons}
            more={more}
            nodeColors={nodeColors}
            onToggle={toggle}
            rows={rows}
            timeZone={timeZone}
          />
        </div>
      </div>
    </div>
  );
}
