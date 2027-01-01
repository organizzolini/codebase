import { useTable } from "../../hooks/use-table/use-table";

import { TableHeaderCell } from "./components/table-header-cell/table-header-cell";
import { useTableColumnHeads } from "./hooks/use-table-column-heads/use-table-column-heads";

import type { SortingFacetInput } from "../../../../../../../../graphql/generated/operations";
import type { SortWrite } from "../../../../../../../calendar-frame/events-api.types";
import type { TableColumn } from "../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** A column among the table's, its sorts, and what changes them. */
export interface TableColumnHeadProperties {
  className?: string;
  column: TableColumn;
  /** Every column of the table, in order. */
  columns: readonly TableColumn[];
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onSortChange?: SortWrite | undefined;
  sort?: readonly SortingFacetInput[] | undefined;
}

// 🧩 Component

/**
 * Renders what heads a column: its name, how it is sorted, and the menu that sorts, moves or removes it.
 */
export function TableColumnHead(
  properties: Readonly<TableColumnHeadProperties>,
): ReactNode {
  const {
    className,
    column,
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
    .filter((other) => !isPositionColumn(other))
    .map((other) => other.id);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="table-column-head"
    >
      <TableHeaderCell
        className="contents"
        column={column}
        sortDirection={getSortDirection(sort, column)}
        {...createHeaderActions(column, {
          ids,
          onColumnsChange,
          onSortChange,
          sort,
        })}
      />
    </div>
  );
}
