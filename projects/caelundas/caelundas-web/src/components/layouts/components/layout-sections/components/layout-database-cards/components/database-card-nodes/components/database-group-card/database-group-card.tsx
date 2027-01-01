import { HeadingItem } from "@codebase/presentation";

import { AttributeLead } from "../../../../../../../../../calendar-page/components/index-calendar/components/attribute-lead/attribute-lead";
import { useTableGroupRow } from "../../../../../layout-database-table/hooks/use-table-group-row/use-table-group-row";

import type { TableRowModel } from "../../../../../layout-database-table/layout-database-table.types";
import type { ResultCardsLayout } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** A group's row, how it is drawn, and what it holds. */
export interface DatabaseGroupCardProperties {
  className?: string;
  facetIcons: readonly (string | undefined)[];
  layout: ResultCardsLayout;
  /** Colors by group id; absent when colors are off. */
  nodeColors: ReadonlyMap<string, string> | undefined;
  onToggle: (id: string) => void;
  /** Draws what the group holds, once open. */
  renderOpen: () => ReactNode;
  row: Extract<TableRowModel, { kind: "group" }>;
}

// 🧩 Component

/**
 * Renders a group as a card tinted by its color, which opens on what it holds.
 */
export function DatabaseGroupCard(
  properties: Readonly<DatabaseGroupCardProperties>,
): ReactNode {
  const {
    className,
    facetIcons,
    layout,
    nodeColors,
    onToggle,
    renderOpen,
    row,
  } = properties;
  const { count, key, label, level } = row.node;

  // 🪝 Hooks
  const { getGroupTint } = useTableGroupRow();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="database-group-card"
    >
      <HeadingItem
        cardStyle={getGroupTint(nodeColors, row.node)}
        columnCount={0}
        depth={row.depth}
        heading={{ count, filter: "", metrics: [], name: label }}
        icon={
          <AttributeLead
            icon={facetIcons[level]}
            id={key ?? undefined}
            label={label}
          />
        }
        isOpen={row.expanded}
        layout={layout}
        metrics={[]}
        onOpenChange={() => {
          onToggle(row.id);
        }}
        renderOpen={renderOpen}
      />
    </div>
  );
}
