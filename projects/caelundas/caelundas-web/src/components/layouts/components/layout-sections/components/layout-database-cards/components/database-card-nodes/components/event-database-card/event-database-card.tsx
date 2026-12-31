import { Card, CardContent } from "@codebase/presentation";

import { useTable } from "../../../../../layout-database-table/hooks/use-table/use-table";
import { MemoEventRow } from "../../../../../layout-database-table/table-rows.constants";

import type {
  TableColumn,
  TableRowModel,
} from "../../../../../layout-database-table/layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** An event's data, the columns to show, and its zone. */
export interface EventDatabaseCardProperties {
  className?: string;
  columns: readonly TableColumn[];
  row: Extract<TableRowModel, { kind: "event" }>;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders an event as a card: its name, then each other column picked that it has a value for, by its label.
 */
export function EventDatabaseCard(
  properties: Readonly<EventDatabaseCardProperties>,
): ReactNode {
  const { className, columns, row, timeZone } = properties;

  // 🪝 Hooks
  const { getAttributeCellEntries, isPositionColumn } = useTable();

  // 🏗 Setup
  const name = columns.find((column) => column.kind === "name");
  const fields = columns.filter(
    (column) =>
      column !== name &&
      !isPositionColumn(column) &&
      (column.kind !== "attribute" ||
        getAttributeCellEntries(row.record, column.prefix ?? "").length > 0),
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="event-database-card"
    >
      <Card
        className="h-full"
        size="sm"
      >
        <CardContent className="flex flex-col gap-2">
          {name === undefined ? null : (
            <MemoEventRow
              className="font-medium"
              column={name}
              row={row}
              timeZone={timeZone}
            />
          )}
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1">
            {fields.map((column) => (
              <div
                key={column.id}
                className="contents"
              >
                <dt className="text-muted-foreground text-xs">
                  {column.label}
                </dt>
                <dd>
                  <MemoEventRow
                    column={column}
                    row={row}
                    timeZone={timeZone}
                  />
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
