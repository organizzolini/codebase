import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  Table as TableRoot,
  TableRow,
} from "@codebase/presentation";

import { useTableGroupRow } from "../../hooks/use-table-group-row/use-table-group-row";
import { useTable } from "../../hooks/use-table/use-table";
import { MemoEventRow, MemoGroupRow } from "../../table-rows.constants";

import { TableSpanRow } from "./components/table-span-row/table-span-row";
import { useEventIndent } from "./hooks/use-event-indent/use-event-indent";

import type {
  TableColumn,
  TableRowModel,
} from "../../layout-database-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The rows, their columns, zone, and handlers. */
export interface TableBodyRowsProperties {
  className?: string;
  columns: readonly TableColumn[];
  levelIcons?: readonly (string | undefined)[] | undefined;
  more?: ((listId: string, shown: number) => void) | undefined;
  nodeColors?: ReadonlyMap<string, string> | undefined;
  onToggle?: ((id: string) => void) | undefined;
  rows: readonly TableRowModel[];
  timeZone: string;
}

// 🧩 Component

/**
 * Renders each row as a group, a button that loads more, or an event.
 */
export function TableBodyRows(
  properties: Readonly<TableBodyRowsProperties>,
): ReactNode {
  const {
    className = "contents",
    columns,
    levelIcons,
    more,
    nodeColors,
    onToggle,
    rows,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { getColumnWidth, getTableWidth } = useTable();
  const { getEventIndent } = useEventIndent();
  const { getGroupHeight, getGroupTop } = useTableGroupRow();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="table-body-rows"
    >
      <TableRoot
        className="table-fixed [&_td]:overflow-hidden"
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
        <TableBody>
          {rows.map((row) => {
            if (row.kind === "group") {
              return (
                <TableRow
                  key={row.id}
                  className="sticky z-[5] hover:bg-transparent has-aria-expanded:bg-transparent"
                  data-depth={row.depth}
                  style={{
                    height: getGroupHeight(),
                    top: getGroupTop(row.depth),
                  }}
                >
                  {columns.map((column, index) => (
                    <TableCell
                      key={column.id}
                      className="py-0"
                    >
                      <MemoGroupRow
                        className="contents"
                        column={column}
                        index={index}
                        levelIcons={levelIcons}
                        nodeColors={nodeColors}
                        onToggle={onToggle}
                        row={row}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              );
            }

            if (row.kind === "more" || row.kind === "placeholder") {
              return (
                <TableRow
                  key={row.id}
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
              <TableRow key={row.id}>
                {columns.map((column, index) => (
                  <TableCell
                    key={column.id}
                    style={getEventIndent(index, row.depth)}
                  >
                    <MemoEventRow
                      className="contents"
                      column={column}
                      row={row}
                      timeZone={timeZone}
                    />
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </TableRoot>
    </div>
  );
}
