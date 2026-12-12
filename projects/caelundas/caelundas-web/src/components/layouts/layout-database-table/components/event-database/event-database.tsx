import { TableCell, TableRow } from "@codebase/presentation";

import { useEventIndent } from "../../../../../hooks/layout-database-table/use-event-indent/use-event-indent";
import { useTable } from "../../../../../hooks/layout-database-table/use-table/use-table";
import { PILL_CLASS_NAME } from "../../layout-database-table.constants";
import { TableNameCell } from "../table-name-cell/table-name-cell";
import { TableTagCell } from "../table-tag-cell/table-tag-cell";

import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** An event row's data, columns, and the zone its times are in. */
export interface EventDatabaseProperties {
  className?: string;
  columns: readonly TableColumn[];
  row: Extract<TableRowModel, { kind: "event" }>;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders an event as a table row, a cell for each column, the first indented beneath its groups.
 */
export function EventDatabase(
  properties: Readonly<EventDatabaseProperties>,
): ReactNode {
  const { className, columns, row, timeZone } = properties;

  // 🪝 Hooks
  const { getCellText, isPositionColumn, isTimeColumn } = useTable();
  const { getEventIndent } = useEventIndent();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <TableRow
      className={className}
      data-testid="event-database"
    >
      {columns.map((column, index) => (
        <TableCell
          key={column.id}
          style={
            index === 0 ? { paddingLeft: getEventIndent(row.depth) } : undefined
          }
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
            <TableNameCell record={row.record} />
          ) : null}
          {column.kind === "tag" ? (
            <TableTagCell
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
        </TableCell>
      ))}
    </TableRow>
  );
}
