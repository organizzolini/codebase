import {
  Table,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../../../ui/table";

import type { ResultsTableColumn } from "../../results-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the SizedTable component.
 */
export interface SizedTableProperties {
  children?: ReactNode;
  className?: string;
  columns: readonly ResultsTableColumn[];
}

// 🧩 Component

/**
 * Renders a table whose columns keep the widths given, so that two of them line up.
 */
export function SizedTable(
  properties: Readonly<SizedTableProperties>,
): ReactNode {
  const { children, className, columns } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  let total = 0;

  for (const { width = 0 } of columns) total += width;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="sized-table"
    >
      <Table
        className="table-fixed [&_td]:overflow-hidden [&_th]:overflow-hidden"
        style={{ width: `max(100%, ${total}rem)` }}
      >
        {/* The first row sets the widths of a fixed table's columns. */}
        <TableHeader
          aria-hidden="true"
          className="invisible"
          data-testid="column-widths"
        >
          <TableRow className="h-0 hover:bg-transparent">
            {columns.map(({ slug, width = 0 }) => (
              <TableHead
                key={slug}
                className="h-0 p-0"
                style={{ width: `${width}rem` }}
              />
            ))}
          </TableRow>
        </TableHeader>
        {children}
      </Table>
    </div>
  );
}
