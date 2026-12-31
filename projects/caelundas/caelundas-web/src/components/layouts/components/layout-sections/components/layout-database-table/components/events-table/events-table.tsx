import {
  ResultsTable,
  TableCell,
  TableRow,
  useTableRow,
} from "@codebase/presentation";

import {
  COLUMN_WIDTH_REM,
  INDENT_REM,
} from "../../layout-database-table.constants";
import { MemoEventRow, MemoGroupRow } from "../../table-rows.constants";
import { TableColumnHead } from "../table-column-head/table-column-head";

import { TableSpanRow } from "./components/table-span-row/table-span-row";

import type { SortingFacetInput } from "../../../../../../../../graphql/generated/operations";
import type { SortWrite } from "../../../../../../../calendar-frame/events-api.types";
import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The rows, their columns and sorts, zone, and handlers. */
export interface EventsTableProperties {
  className?: string;
  columns: readonly TableColumn[];
  facetIcons?: readonly (string | undefined)[] | undefined;
  more?: ((listId: string, shown: number) => void) | undefined;
  nodeColors?: ReadonlyMap<string, string> | undefined;
  onColumnsChange?: ((columns: readonly string[]) => void) | undefined;
  onSortChange?: SortWrite | undefined;
  onToggle?: ((id: string) => void) | undefined;
  rows: readonly TableRowModel[];
  sort?: readonly SortingFacetInput[] | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the shared table, each row a group, a button that loads more, or an event.
 */
export function EventsTable(
  properties: Readonly<EventsTableProperties>,
): ReactNode {
  const {
    className = "contents",
    columns,
    facetIcons,
    more,
    nodeColors,
    onColumnsChange,
    onSortChange,
    onToggle,
    rows,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { placeRow } = useTableRow();

  // 🏗 Setup
  const heads = columns.map((column) => ({
    name: (
      <TableColumnHead
        className="contents"
        column={column}
        columns={columns}
        onColumnsChange={onColumnsChange}
        onSortChange={onSortChange}
        sort={sort}
      />
    ),
    slug: column.id,
    width: COLUMN_WIDTH_REM[column.kind],
  }));

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="events-table"
    >
      <ResultsTable
        className="contents"
        columns={heads}
        hasPinnedHeadings
      >
        {rows.map((row) => {
          const place = placeRow({
            depth: row.depth,
            indentStep: INDENT_REM,
            isPinned: row.kind === "group",
          });

          if (row.kind === "more" || row.kind === "placeholder") {
            return (
              <TableRow
                key={row.id}
                {...place}
                className="hover:bg-transparent"
              >
                <TableCell
                  className="p-0"
                  colSpan={columns.length}
                >
                  <TableSpanRow
                    more={more}
                    row={row}
                  />
                </TableCell>
              </TableRow>
            );
          }

          return (
            <TableRow
              key={row.id}
              {...place}
            >
              {columns.map((column, index) => (
                <TableCell
                  key={column.id}
                  className={`${index === 0 ? "ps-(--query-indent)" : ""} ${row.kind === "group" ? "py-0" : ""}`}
                >
                  {row.kind === "group" ? (
                    <MemoGroupRow
                      className="contents"
                      column={column}
                      facetIcons={facetIcons}
                      index={index}
                      nodeColors={nodeColors}
                      onToggle={onToggle}
                      row={row}
                    />
                  ) : (
                    <MemoEventRow
                      className="contents"
                      column={column}
                      row={row}
                      timeZone={timeZone}
                    />
                  )}
                </TableCell>
              ))}
            </TableRow>
          );
        })}
      </ResultsTable>
    </div>
  );
}
