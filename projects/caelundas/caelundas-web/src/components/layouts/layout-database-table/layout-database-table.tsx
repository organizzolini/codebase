import { useMemo } from "react";

import { Table as TableRoot } from "@codebase/presentation";

import { useLayoutDatabaseTable } from "../../../hooks/layout-database-table/use-layout-database-table/use-layout-database-table";
import { useTableRows } from "../../../hooks/query/use-group-query/hooks/use-table-rows/use-table-rows";
import { createEventGroupFields } from "../../querying/query-bar/components/query-data/components/data-search/calendar-search.utilities";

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
  const { className, onColumnsChange, onSortChange, sort, timeZone } =
    properties;

  // 🪝 Hooks
  const fields = useMemo(
    () => createEventGroupFields(properties.facets),
    [properties.facets],
  );
  const tableRows = useTableRows({
    ...properties,
    fields,
    sort: properties.sort,
  });
  const { levelIcons, more, rows, toggle } = tableRows;
  const {
    bodyReference,
    columns,
    headReference,
    nodeColors,
    syncScroll,
    tableStyle,
  } = useLayoutDatabaseTable({ ...properties, fields, tableRows });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-database-table"
    >
      <div className="flex h-full flex-col border-t">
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
