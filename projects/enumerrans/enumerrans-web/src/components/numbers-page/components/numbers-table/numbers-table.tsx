import {
  nameOf,
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@codebase/presentation";

import type { NumbersState } from "../../numbers-page.types";
import type { QueryCatalogOption } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersTable component.
 */
export interface NumbersTableProperties {
  /** The body's rows: headings, numbers and pagers. */
  children?: ReactNode;
  className?: string;
  /** The fields a slug is named by. */
  fields: readonly QueryCatalogOption[];
  /** Whether headings are drawn, whose carets take the first column. */
  isGrouped?: boolean;
  /** What is selected: a column per field, and tags. */
  selecting: NonNullable<NumbersState["selecting"]>;
}

// 🧩 Component

/**
 * Renders the one table of the results under a sticky header. It scrolls in its own box.
 */
export function NumbersTable(
  properties: Readonly<NumbersTableProperties>,
): ReactNode {
  const {
    children,
    className,
    fields,
    isGrouped = false,
    selecting,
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
      data-testid="numbers-table"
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
              <TableHead>Number</TableHead>
              {selecting.fields.map((slug) => (
                <TableHead key={slug}>{nameOf(fields, slug)}</TableHead>
              ))}
              {selecting.tags.length > 0 ? <TableHead>Tags</TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>{children}</TableBody>
        </Table>
      </div>
    </div>
  );
}
