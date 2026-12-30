import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../../ui/table";

import type { QueryCatalogOption } from "../../../query-bar/query-bar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the ResultsTable component.
 */
export interface ResultsTableProperties {
  /** The body's rows: headings, results and pagers. */
  children?: ReactNode;
  className?: string;
  /** The application's columns, in order. */
  columns: readonly QueryCatalogOption[];
  /** Whether rows open into a detail, whose carets take the last column. */
  hasDetail?: boolean;
  /** Whether headings are drawn, whose carets take the first column. */
  isGrouped?: boolean;
}

// 🧩 Component

/**
 * Renders the one table of the results under a sticky header. It scrolls in its own box.
 */
export function ResultsTable(
  properties: Readonly<ResultsTableProperties>,
): ReactNode {
  const {
    children,
    className,
    columns,
    hasDetail = false,
    isGrouped = false,
  } = properties;

  // 🪝 Hooks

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
      {/* A sticky header needs the box it sticks to to be the one that scrolls. */}
      <div className="overflow-hidden rounded-lg border [&>div]:max-h-[75dvh]">
        <Table>
          {/* The cells draw the line: a row's border does not stick with them. */}
          <TableHeader className="bg-background sticky top-0 z-10 [&_th]:shadow-[inset_0_-1px_0_hsl(var(--border))] [&_tr]:border-b-0">
            <TableRow>
              {isGrouped ? (
                <TableHead className="w-0">
                  <span className="sr-only">Open</span>
                </TableHead>
              ) : null}
              {columns.map(({ name, slug }) => (
                <TableHead key={slug}>{name}</TableHead>
              ))}
              {hasDetail ? (
                <TableHead className="w-0">
                  <span className="sr-only">Details</span>
                </TableHead>
              ) : null}
            </TableRow>
          </TableHeader>
          <TableBody>{children}</TableBody>
        </Table>
      </div>
    </div>
  );
}
