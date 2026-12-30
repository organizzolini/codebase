import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
} from "@codebase/presentation";

import { useTable } from "../../hooks/use-table/use-table";

import { TableHeaderCell } from "./components/table-header-cell/table-header-cell";
import { useTableColumnHeads } from "./hooks/use-table-column-heads/use-table-column-heads";

import type { SortingFacetInput } from "../../../../../../../../graphql/generated/operations";
import type { SortWrite } from "../../../../../../../calendar-frame/events-api.types";
import type { TableColumn } from "../../layout-database-table.types";
import type { ReactNode, Ref as Reference } from "react";

// 🔖 Type

/** The columns, sorts, handlers, and the strip's scroller ref. */
export interface TableHeadStripProperties {
  className?: string;
  columns: readonly TableColumn[];
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onSortChange?: SortWrite | undefined;
  scrollReference?: Reference<HTMLDivElement>;
  sort?: readonly SortingFacetInput[] | undefined;
}

// 🧩 Component

/**
 * Renders the column heads above the scroll container, so rows never pass behind them; the body's scroll moves it sideways.
 */
export function TableHeadStrip(
  properties: Readonly<TableHeadStripProperties>,
): ReactNode {
  const {
    className,
    columns,
    onColumnsChange,
    onSortChange,
    scrollReference,
    sort = [],
  } = properties;

  // 🪝 Hooks
  const { getColumnWidth, getTableWidth, isPositionColumn } = useTable();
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
    <div
      className={className}
      data-testid="table-head-strip"
    >
      <div
        ref={scrollReference}
        className="shrink-0 overflow-hidden [scrollbar-gutter:stable] [&>div]:overflow-visible"
      >
        <Table
          className="table-fixed [&_th]:overflow-hidden"
          style={{ width: getTableWidth(columns) }}
        >
          <TableHeader
            aria-hidden="true"
            className="invisible"
            data-testid="table-sizer"
          >
            <TableRow className="h-0 hover:bg-transparent">
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className="h-0 p-0"
                  style={{ width: getColumnWidth(column) }}
                />
              ))}
            </TableRow>
          </TableHeader>
          <TableHeader>
            <TableRow
              className="h-10 border-b-0 hover:bg-transparent"
              data-testid="table-column-heads"
            >
              {columns.map((column) => (
                <TableHead
                  key={column.id}
                  className={column.kind === "number" ? "w-12" : undefined}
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
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
        </Table>
      </div>
    </div>
  );
}
