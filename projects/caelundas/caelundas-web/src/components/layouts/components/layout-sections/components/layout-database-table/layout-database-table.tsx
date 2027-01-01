import { LayoutGroupsError } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { useGroupFacets } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets";
import { useLayoutOpen } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { LayoutDatabaseTableSkeleton } from "../../../../../layouts-skeleton/components/layout-database-table-skeleton/layout-database-table-skeleton";

import { EventsTable } from "./components/events-table/events-table";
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
  // The loader read the tree; only the facets a group opens are read here, at the top, so the stack of a read stays shallow beneath the table.
  const { columns } = useTableColumns(properties);
  const open = useLayoutOpen();
  const facets = useGroupFacets(tree, open.read, open.prune);
  useLayoutSync({ facets, open, query: tree?.query });
  const tableRows = useTableRows(properties, { facets, open });
  const { facetIcons, more, rows, toggle } = tableRows;
  const { nodeColors } = useLayoutDatabaseTable(properties, tableRows);

  // 🏗 Setup

  // 💪 Handlers
  // ♻️ Lifecycle

  // 🏁 Early Returns
  // A grouped table is loading until the load's tree lands.
  if (grouping.facets.length > 0 && tree === null) {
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
          error={facets.error}
          onRetry={facets.retry}
          subject="table"
        />
        <EventsTable
          columns={columns}
          facetIcons={facetIcons}
          more={more}
          nodeColors={nodeColors}
          onColumnsChange={onColumnsChange}
          onSortChange={onSortChange}
          onToggle={toggle}
          rows={rows}
          sort={sort}
          timeZone={timeZone}
        />
      </div>
    </div>
  );
}
