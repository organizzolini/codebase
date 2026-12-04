import { TableCell, TableRow } from "@codebase/presentation";

import { useEventIndent } from "../../../../../hooks/table/use-event-indent/use-event-indent";
import { useTableCells } from "../../../../../hooks/table/use-table-cells/use-table-cells";
import { useTableColumns } from "../../../../../hooks/table/use-table-columns/use-table-columns";
import { PILL_CLASS_NAME } from "../../calendar-table.constants";
import { TableNameCell } from "../table-name-cell/table-name-cell";
import { TableTagCell } from "../table-tag-cell/table-tag-cell";

import type { TableColumn, TableRowModel } from "../../calendar-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** An event row's data, columns, and the zone its times are in. */
export interface TableEventRowProperties {
  className?: string;
  columns: readonly TableColumn[];
  row: Extract<TableRowModel, { kind: "event" }>;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders an event as a table row, a cell for each column, the first indented beneath its groups.
 */
export function TableEventRow(
  properties: Readonly<TableEventRowProperties>,
): ReactNode {
  const { className, columns, row, timeZone } = properties;

  // 🪝 Hooks
  const { getCellText } = useTableCells();
  const { isPositionColumn, isTimeColumn } = useTableColumns();
  const { indent } = useEventIndent(row.depth);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <TableRow
      className={className}
      data-testid="table-event-row"
    >
      {columns.map((column, index) => (
        <TableCell
          key={column.id}
          style={index === 0 ? { paddingLeft: indent } : undefined}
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
