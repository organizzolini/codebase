import { TableBody, TableHeader, TableRow } from "../../../../../../ui/table";
import { useTableSticky } from "../../hooks/use-table-sticky/use-table-sticky";
import { SizedTable } from "../sized-table/sized-table";

import type { ResultsTableColumn } from "../../results-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the PinnedTable component.
 */
export interface PinnedTableProperties {
  children?: ReactNode;
  className?: string | undefined;
  columns: readonly ResultsTableColumn[];
  /** The header's cells, one for each column. */
  heads: ReactNode;
}

// 🧩 Component

/**
 * Renders a table filling its parent, its header and open headings kept over the rows, which never show behind them.
 */
export function PinnedTable(
  properties: Readonly<PinnedTableProperties>,
): ReactNode {
  const { children, className, columns, heads } = properties;

  // 🪝 Hooks
  const { attach } = useTableSticky();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="results-table"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        <div
          className="shrink-0 overflow-hidden [scrollbar-gutter:stable] [&>div>div]:overflow-visible"
          data-testid="results-table-heads"
        >
          <SizedTable
            className="contents"
            columns={columns}
          >
            <TableHeader>
              <TableRow className="h-10 border-b-0 hover:bg-transparent">
                {heads}
              </TableRow>
            </TableHeader>
          </SizedTable>
        </div>
        <div
          ref={attach}
          className="min-h-0 flex-1 overflow-auto [&>div>div]:overflow-visible"
          data-testid="results-table-body"
        >
          <SizedTable
            className="contents"
            columns={columns}
          >
            <TableBody>{children}</TableBody>
          </SizedTable>
        </div>
      </div>
    </div>
  );
}
