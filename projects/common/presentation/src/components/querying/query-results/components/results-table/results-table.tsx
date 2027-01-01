import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../ui/table";

import { PinnedTable } from "./components/pinned-table/pinned-table";

import type { ResultsTableColumn } from "./results-table.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the ResultsTable component.
 */
export type ResultsTableProperties = SharedProperties &
  (
    | {
        /** Whether rows open into a detail, whose carets take the last column. */
        hasDetail?: boolean;
        hasPinnedHeadings?: false;
        /** Whether headings are drawn, whose carets take the first column. */
        isGrouped?: boolean;
      }
    | {
        hasDetail?: never;
        /** Whether it fills its parent, its open headings kept over their rows. */
        hasPinnedHeadings: true;
        isGrouped?: never;
      }
  );

/** What a table takes, whichever way its headings are drawn. */
interface SharedProperties {
  /** The body's rows: headings, results and pagers. */
  children?: ReactNode;
  className?: string;
  /** The application's columns, in order. */
  columns: readonly ResultsTableColumn[];
}

// 🧩 Component

/**
 * Renders the one table of the results under a header that stays. It scrolls in its own box.
 */
export function ResultsTable(
  properties: Readonly<ResultsTableProperties>,
): ReactNode {
  const {
    children,
    className,
    columns,
    hasDetail = false,
    hasPinnedHeadings = false,
    isGrouped = false,
  } = properties;

  // 🪝 Hooks

  // 🏗 Setup
  const open = { name: <span className="sr-only">Open</span>, slug: "$open" };
  const details = {
    name: <span className="sr-only">Details</span>,
    slug: "$details",
  };
  const heads = [
    ...(isGrouped ? [open] : []),
    ...columns,
    ...(hasDetail ? [details] : []),
  ].map((column) => (
    <TableHead
      key={column.slug}
      // A column of carets is only as wide as they are.
      className={column === open || column === details ? "w-0" : undefined}
    >
      {column.name}
    </TableHead>
  ));

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (hasPinnedHeadings) {
    return (
      <PinnedTable
        className={className}
        columns={columns}
        heads={heads}
      >
        {children}
      </PinnedTable>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="results-table"
    >
      {/* A sticky header needs the box it sticks to to be the one that scrolls. */}
      <div className="overflow-hidden rounded-lg border [&>div]:max-h-[75dvh]">
        <Table>
          {/* The cells draw the line: a row's border does not stick with them. */}
          <TableHeader className="bg-background sticky top-0 z-10 [&_th]:shadow-[inset_0_-1px_0_hsl(var(--border))] [&_tr]:border-b-0">
            <TableRow>{heads}</TableRow>
          </TableHeader>
          <TableBody>{children}</TableBody>
        </Table>
      </div>
    </div>
  );
}
