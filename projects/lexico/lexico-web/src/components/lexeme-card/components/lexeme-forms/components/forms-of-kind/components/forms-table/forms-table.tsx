import {
  cn,
  Table,
  TableBody,
  TableCell,
  TableRow,
} from "@codebase/presentation";

import { InflectionTag } from "../../../../../inflection-tag/inflection-tag";

import { FORMS_ROW } from "./forms-table.constants";

import type { FormsTableAxis } from "./forms-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The properties FormsTable accepts.
 */
export interface FormsTableProperties {
  className?: string;
  columns: FormsTableAxis[];
  /** Finds the words written for the form at a row and a column. */
  lookup: (row: string, column: string) => string[];
  rows: FormsTableAxis[];
}

// 🧩 Component

/**
 * A grid of a lexeme's forms: cases or persons down the side, numbers across the top, each cell holding its word.
 */
export function FormsTable(
  properties: Readonly<FormsTableProperties>,
): ReactNode {
  const { className, columns, lookup, rows } = properties;

  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="forms-table"
    >
      <Table className="table-fixed">
        <TableBody>
          {rows.map((row, rowIndex) => (
            <TableRow
              key={row.key}
              className={FORMS_ROW}
            >
              {columns.map((column, columnIndex) => {
                const words = lookup(row.key, column.key);

                return (
                  <TableCell
                    key={column.key}
                    className={cn(
                      "relative h-14 text-center whitespace-normal",
                      columnIndex > 0 && "border-l",
                    )}
                  >
                    {columnIndex === 0 && (
                      <span
                        className="pointer-events-none absolute top-1 left-1.5"
                        aria-hidden
                      >
                        <InflectionTag value={row.key} />
                      </span>
                    )}
                    {rowIndex === 0 && (
                      <span
                        className="pointer-events-none absolute top-1 right-1.5"
                        aria-hidden
                      >
                        <InflectionTag value={column.key} />
                      </span>
                    )}
                    <span className="sr-only">
                      {row.label} {column.label}:{" "}
                    </span>
                    {words.length === 0 ? (
                      <span className="text-muted-foreground">–</span>
                    ) : (
                      words.map((word) => (
                        <div
                          key={word}
                          className="break-words"
                        >
                          {word}
                        </div>
                      ))
                    )}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
