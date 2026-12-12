import { TableRow } from "@codebase/presentation";

import { useTableColumnHeads } from "../../../../../hooks/layout-database-table/use-table-column-heads/use-table-column-heads";
import { useTable } from "../../../../../hooks/layout-database-table/use-table/use-table";
import { TableHeaderCell } from "../table-header-cell/table-header-cell";

import type { QuerySortLevel } from "../../../../querying/query-bar/components/sort-strip/sort-strip.types";
import type { TableColumn } from "../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The table's column heads, their sorts, and handlers. */
export interface TableColumnHeadsProperties {
  className?: string;
  columns: readonly TableColumn[];
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onSortChange?: ((sort: QuerySortLevel[] | undefined) => void) | undefined;
  sort?: readonly QuerySortLevel[] | undefined;
}

// 🧩 Component

/**
 * Renders the header row: each column's name as a pill with a menu to sort, move, or deselect it.
 */
export function TableColumnHeads(
  properties: Readonly<TableColumnHeadsProperties>,
): ReactNode {
  const {
    className,
    columns,
    onColumnsChange,
    onSortChange,
    sort = [],
  } = properties;

  // 🪝 Hooks
  const { isPositionColumn } = useTable();
  const { createHeaderActions, getSortDirection } = useTableColumnHeads();

  // 🏗 Setup
  const ids = columns
    .filter((column) => !isPositionColumn(column))
    .map((column) => column.id);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <TableRow
      className={`h-10 border-b-0 hover:bg-transparent ${className ?? ""}`}
      data-testid="table-column-heads"
    >
      {columns.map((column) => (
        <TableHeaderCell
          key={column.id}
          column={column}
          sortDirection={getSortDirection(sort, column)}
          {...createHeaderActions(column, {
            ids,
            onColumnsChange,
            onSortChange,
            sort,
          })}
        />
      ))}
    </TableRow>
  );
}
