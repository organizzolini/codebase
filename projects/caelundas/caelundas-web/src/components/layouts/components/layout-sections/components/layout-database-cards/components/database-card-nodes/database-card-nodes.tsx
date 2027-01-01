import { ResultCards } from "@codebase/presentation";

import { LayoutGroupPlaceholder } from "../../../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";
import { TableMoreRow } from "../../../layout-database-table/components/table-more-row/table-more-row";

import { DatabaseGroupCard } from "./components/database-group-card/database-group-card";
import { EventDatabaseCard } from "./components/event-database-card/event-database-card";

import type { TableColumn } from "../../../layout-database-table/layout-database-table.types";
import type { DatabaseListNode } from "../../hooks/use-layout-database-cards/use-layout-database-cards.types";
import type {
  CardWidths,
  ResultCard,
  ResultCardsLayout,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/** The nested rows, their columns, colors, zone, and handlers. */
export interface DatabaseCardNodesProperties {
  className?: string;
  columns: readonly TableColumn[];
  facetIcons: readonly (string | undefined)[];
  layout: ResultCardsLayout;
  /** Colors by group id; absent when colors are off. */
  nodeColors: ReadonlyMap<string, string> | undefined;
  nodes: readonly DatabaseListNode[];
  onMore: (listId: string, shown: number) => void;
  onToggle: (id: string) => void;
  timeZone: string;
  /** The columns each widened card takes, by its row's id. */
  widths: CardWidths;
}

// 🧩 Component

/**
 * Renders rows as event cards, or as group cards that hold their own rows once open.
 */
export function DatabaseCardNodes(
  properties: Readonly<DatabaseCardNodesProperties>,
): ReactNode {
  const { className, nodes, ...shared } = properties;
  const { columns, layout, onMore, timeZone } = shared;

  // 🪝 Hooks

  // 🏗 Setup
  const cards: ResultCard[] = [];
  const footer: ReactNode[] = [];

  for (const { children, row } of nodes) {
    switch (row.kind) {
      case "event": {
        cards.push({
          key: row.id,
          node: (
            <EventDatabaseCard
              className="h-full"
              columns={columns}
              row={row}
              timeZone={timeZone}
            />
          ),
        });
        break;
      }
      case "group": {
        cards.push({
          key: row.id,
          node: (
            <DatabaseGroupCard
              facetIcons={shared.facetIcons}
              layout={layout}
              nodeColors={shared.nodeColors}
              onToggle={shared.onToggle}
              renderOpen={() => (
                <DatabaseCardNodes
                  {...shared}
                  nodes={children}
                />
              )}
              row={row}
            />
          ),
        });
        break;
      }
      case "more": {
        footer.push(
          <TableMoreRow
            key={row.id}
            onMore={onMore}
            row={{ ...row, depth: 0 }}
          />,
        );
        break;
      }
      case "placeholder": {
        footer.push(
          <LayoutGroupPlaceholder
            key={row.id}
            count={1}
            shape="card"
          />,
        );
        break;
      }
    }
  }

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="database-card-nodes"
    >
      <ResultCards
        cards={cards}
        holds={nodes[0]?.row.kind === "group" ? "headings" : "rows"}
        layout={layout}
        minimumWidth="18rem"
        widths={shared.widths}
      >
        {footer}
      </ResultCards>
    </div>
  );
}
