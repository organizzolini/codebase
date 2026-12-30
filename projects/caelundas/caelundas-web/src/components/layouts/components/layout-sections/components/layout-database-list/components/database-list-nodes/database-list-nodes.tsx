import { HeadingItem, useResultFormat } from "@codebase/presentation";

import { AttributeLead } from "../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { LayoutGroupPlaceholder } from "../../../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";
import { TableMoreRow } from "../../../layout-database-table/components/table-more-row/table-more-row";
import { useTableGroupRow } from "../../../layout-database-table/hooks/use-table-group-row/use-table-group-row";

import { EventDatabaseCard } from "./components/event-database-card/event-database-card";

import type { TableColumn } from "../../../layout-database-table/layout-database-table.types";
import type { DatabaseListNode } from "../../hooks/use-layout-database-list/use-layout-database-list.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The nested rows, their columns, colors, zone, and handlers. */
export interface DatabaseListNodesProperties {
  className?: string;
  columns: readonly TableColumn[];
  levelIcons: readonly (string | undefined)[];
  /** Colors by group id; absent when colors are off. */
  nodeColors: ReadonlyMap<string, string> | undefined;
  nodes: readonly DatabaseListNode[];
  onMore: (listId: string, shown: number) => void;
  onToggle: (id: string) => void;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders rows as a grid of event cards, or as group cards that hold their own rows once open.
 */
export function DatabaseListNodes(
  properties: Readonly<DatabaseListNodesProperties>,
): ReactNode {
  const { className, nodes, ...shared } = properties;
  const { columns, levelIcons, nodeColors, onMore, onToggle, timeZone } =
    shared;

  // 🪝 Hooks
  const { getGroupTint } = useTableGroupRow();
  const { toCardGrid } = useResultFormat();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="database-list-nodes"
    >
      <div {...toCardGrid("18rem")}>
        {nodes.map(({ children, row }) => {
          if (row.kind === "event") {
            return (
              <EventDatabaseCard
                key={row.id}
                columns={columns}
                row={row}
                timeZone={timeZone}
              />
            );
          }

          if (row.kind === "more") {
            return (
              <TableMoreRow
                key={row.id}
                className="col-span-full"
                onMore={onMore}
                row={{ ...row, depth: 0 }}
              />
            );
          }

          if (row.kind === "placeholder") {
            return (
              <LayoutGroupPlaceholder
                key={row.id}
                className="col-span-full"
                count={1}
                shape="card"
              />
            );
          }

          const { count, key, label, level } = row.node;

          return (
            <HeadingItem
              key={row.id}
              cardStyle={getGroupTint(nodeColors, row.node)}
              className="col-span-full"
              columnCount={columns.length}
              depth={row.depth}
              heading={{ count, filter: "", metrics: [], name: label }}
              icon={
                <AttributeLead
                  icon={levelIcons[level]}
                  id={key ?? undefined}
                  label={label}
                />
              }
              isOpen={row.expanded}
              layout="list"
              metrics={[]}
              onOpenChange={() => {
                onToggle(row.id);
              }}
              renderOpen={() => (
                <DatabaseListNodes
                  {...shared}
                  nodes={children}
                />
              )}
            />
          );
        })}
      </div>
    </div>
  );
}
