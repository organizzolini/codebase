// 🏷️ Types

import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";

/**
 * What decides whether an event row draws again.
 */
export interface EventRowComparison {
  column: TableColumn;
  row: Extract<TableRowModel, { kind: "event" }>;
  timeZone: string;
}
