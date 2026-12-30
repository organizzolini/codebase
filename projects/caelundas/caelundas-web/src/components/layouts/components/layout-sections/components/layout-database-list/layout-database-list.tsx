import { LayoutGroupsError } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { useGroupFacets } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets";
import { useLayoutOpen } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { LayoutDatabaseListSkeleton } from "../../../../../layouts-skeleton/components/skeleton-body/components/layout-database-list-skeleton/layout-database-list-skeleton";
import { useTableColumns } from "../layout-database-table/hooks/use-table-columns/use-table-columns";
import { useTableRows } from "../layout-database-table/hooks/use-table-rows/use-table-rows";

import { DatabaseListNodes } from "./components/database-list-nodes/database-list-nodes";
import { useLayoutDatabaseList } from "./hooks/use-layout-database-list/use-layout-database-list";

import type { TableLayoutProperties } from "../layout-database-table/layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The list's query, columns and handlers, and its class name.
 */
export interface LayoutDatabaseListProperties extends TableLayoutProperties {
  className?: string;
}

// 🧩 Component

/**
 * Renders the events as cards, each with the columns picked, nested in cards of their groups that open and close.
 */
export function LayoutDatabaseList(
  properties: Readonly<LayoutDatabaseListProperties>,
): ReactNode {
  const { className, grouping, timeZone, tree } = properties;

  // 🪝 Hooks
  // The table's own reads: the list only draws its rows as cards.
  const { columns } = useTableColumns(properties);
  const open = useLayoutOpen();
  const facets = useGroupFacets(tree, open.read, open.prune);
  useLayoutSync({ facets, open, query: tree?.query });
  const { facetIcons, more, rows, toggle } = useTableRows(properties, {
    facets,
    open,
  });
  const { nodeColors, nodes } = useLayoutDatabaseList(properties, rows);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // A grouped list is loading until the load's tree lands.
  if (grouping.facets.length > 0 && tree === null) {
    return (
      <div
        aria-busy="true"
        className={className}
        data-testid="layout-database-list"
      >
        <LayoutDatabaseListSkeleton />
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-database-list"
    >
      <div className="flex h-full flex-col border-t">
        <LayoutGroupsError
          error={facets.error}
          onRetry={facets.retry}
          subject="list"
        />
        <div className="min-h-0 flex-1 overflow-auto p-2">
          <DatabaseListNodes
            columns={columns}
            facetIcons={facetIcons}
            nodeColors={nodeColors}
            nodes={nodes}
            onMore={more}
            onToggle={toggle}
            timeZone={timeZone}
          />
        </div>
      </div>
    </div>
  );
}
