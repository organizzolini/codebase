import { Table as TableRoot } from "@codebase/presentation";

import { useLayoutDatabaseTable } from "../../../hooks/layout-database-table/use-layout-database-table/use-layout-database-table";
import { useLayoutOpen } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useGroupLevels } from "../../../hooks/query-data/use-group-levels/use-group-levels";
import { useTableColumns } from "../../../hooks/query/use-group-query/hooks/use-table-columns/use-table-columns";
import { useTableQuery } from "../../../hooks/query/use-group-query/hooks/use-table-query/use-table-query";
import { useTableRows } from "../../../hooks/query/use-group-query/hooks/use-table-rows/use-table-rows";
import { LayoutGroupsError } from "../../layout-states/layout-groups-error/layout-groups-error";

import { LayoutDatabaseTableSkeleton } from "./components/layout-database-table-skeleton/layout-database-table-skeleton";
import { TableBodyRows } from "./components/table-body-rows/table-body-rows";
import { TableHeadStrip } from "./components/table-head-strip/table-head-strip";
import { TableSizer } from "./components/table-sizer/table-sizer";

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
    onColumnsChange,
    onPageChange,
    onSortChange,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  // The levels are read here, at the top, so the stack of a read stays shallow beneath the table.
  const columns = useTableColumns(properties);
  const open = useLayoutOpen();
  const query = useTableQuery(properties, columns);
  const levels = useGroupLevels(query, open.state.expanded, open.prune);
  useLayoutSync({ levels, onPageChange, open, query });
  const tableRows = useTableRows(properties, { levels, open });
  const { levelIcons, more, rows, toggle } = tableRows;
  const { bodyReference, headReference, nodeColors, syncScroll, tableStyle } =
    useLayoutDatabaseTable(properties, { columns, tableRows });

  // 🏗 Setup

  // 💪 Handlers
  const handleRetry = (): void => {
    levels.retry(open.state.expanded);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (levels.isLoading) {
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
          onRetry={handleRetry}
          subject="table"
        />
        <TableHeadStrip
          columns={columns}
          onColumnsChange={onColumnsChange}
          onSortChange={onSortChange}
          scrollReference={headReference}
          sort={sort}
        />
        <div
          ref={bodyReference}
          className="min-h-0 flex-1 overflow-auto [&>div]:overflow-visible"
          data-testid="calendar-table-body"
          onScroll={syncScroll}
        >
          <TableRoot
            className="table-fixed [&_td]:overflow-hidden"
            style={tableStyle}
          >
            <TableSizer columns={columns} />
            <TableBodyRows
              columns={columns}
              levelIcons={levelIcons}
              more={more}
              nodeColors={nodeColors}
              onToggle={toggle}
              rows={rows}
              timeZone={timeZone}
            />
          </TableRoot>
        </div>
      </div>
    </div>
  );
}
