import { useState } from "react";

import { LayoutGroupsError } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { useGroupFacets } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets";
import { useLayoutOpen } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutSync } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { LayoutDatabaseCardsSkeleton } from "../../../../../layouts-skeleton/components/skeleton-body/components/layout-database-cards-skeleton/layout-database-cards-skeleton";
import { useTableColumns } from "../layout-database-table/hooks/use-table-columns/use-table-columns";
import { useTableRows } from "../layout-database-table/hooks/use-table-rows/use-table-rows";

import { DatabaseCardNodes } from "./components/database-card-nodes/database-card-nodes";
import { useLayoutDatabaseCards } from "./hooks/use-layout-database-cards/use-layout-database-cards";

import type { TableLayoutProperties } from "../layout-database-table/layout-database-table.types";
import type { CardWidths, ResultCardsLayout } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The query, columns and handlers of the cards, and their layout.
 */
export interface LayoutDatabaseCardsProperties extends TableLayoutProperties {
  className?: string;
  layout: ResultCardsLayout;
}

// 🧩 Component

/**
 * Renders the events as cards, each with the columns picked, nested in cards of their groups that open and close.
 */
export function LayoutDatabaseCards(
  properties: Readonly<LayoutDatabaseCardsProperties>,
): ReactNode {
  const { className, grouping, layout, timeZone, tree } = properties;

  // 🪝 Hooks
  const [widths] = useState<CardWidths>(() => new Map());
  // The table's own reads: the list only draws its rows as cards.
  const { columns } = useTableColumns(properties);
  const open = useLayoutOpen();
  const facets = useGroupFacets(tree, open.read, open.prune);
  useLayoutSync({ facets, open, query: tree?.query });
  const { facetIcons, more, rows, toggle } = useTableRows(properties, {
    facets,
    open,
  });
  const { nodeColors, nodes } = useLayoutDatabaseCards(properties, rows);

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
        data-testid="layout-database-cards"
      >
        <LayoutDatabaseCardsSkeleton layout={layout} />
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-database-cards"
    >
      <div className="flex h-full flex-col border-t">
        <LayoutGroupsError
          error={facets.error}
          onRetry={facets.retry}
          subject={layout}
        />
        <div className="min-h-0 flex-1 overflow-auto p-2">
          <DatabaseCardNodes
            columns={columns}
            facetIcons={facetIcons}
            layout={layout}
            nodeColors={nodeColors}
            nodes={nodes}
            onMore={more}
            onToggle={toggle}
            timeZone={timeZone}
            widths={widths}
          />
        </div>
      </div>
    </div>
  );
}
