import { useTable } from "../../hooks/use-table/use-table";
import { PILL_CLASS_NAME } from "../../layout-database-table.constants";

import { TableAttributeCell } from "./components/table-attribute-cell/table-attribute-cell";
import { TableNameCell } from "./components/table-name-cell/table-name-cell";

import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** An event's data, the column to show, and its zone. */
export interface EventDatabaseProperties {
  className?: string;
  column: TableColumn;
  row: Extract<TableRowModel, { kind: "event" }>;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders what a column shows of an event, in a cell of its row.
 */
export function EventDatabase(
  properties: Readonly<EventDatabaseProperties>,
): ReactNode {
  const { className, column, row, timeZone } = properties;

  // 🪝 Hooks
  const { getCellText, isPositionColumn, isTimeColumn } = useTable();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-database"
    >
      {isPositionColumn(column) ? (
        <span
          className={`${PILL_CLASS_NAME} text-muted-foreground text-xs tabular-nums`}
          data-testid="table-position-pill"
        >
          {row.position}
        </span>
      ) : null}
      {column.kind === "name" ? (
        <TableNameCell
          className="contents"
          record={row.record}
        />
      ) : null}
      {column.kind === "attribute" ? (
        <TableAttributeCell
          className="contents"
          prefix={column.prefix ?? ""}
          record={row.record}
        />
      ) : null}
      {isTimeColumn(column) ? (
        <span
          className={PILL_CLASS_NAME}
          data-testid="table-time-pill"
        >
          {getCellText(row.record, column, timeZone)}
        </span>
      ) : null}
    </div>
  );
}
