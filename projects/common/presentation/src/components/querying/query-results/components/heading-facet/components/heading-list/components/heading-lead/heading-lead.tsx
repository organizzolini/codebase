import { TableCell, TableRow } from "../../../../../../../../ui/table";
import { useResultFormat } from "../../../../../../hooks/use-result-format/use-result-format";

import type { QueryResultsLayout } from "../../../../../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingLead component.
 */
export interface HeadingLeadProperties {
  /** What the application says of the heading. */
  children: ReactNode;
  className?: string;
  /** How many columns a table has, beside its carets'. */
  columnCount: number;
  /** How many headings its heading is under. */
  depth: number;
  layout: QueryResultsLayout;
}

// 🧩 Component

/**
 * Renders what an open heading says before what it holds, a row of its own in a table.
 */
export function HeadingLead(
  properties: Readonly<HeadingLeadProperties>,
): ReactNode {
  const { children, className, columnCount, depth, layout } = properties;

  // 🪝 Hooks
  const { toIndent } = useResultFormat();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return (
      <TableRow className="hover:bg-transparent">
        <TableCell />
        <TableCell
          className="whitespace-normal"
          colSpan={columnCount}
          style={{ paddingInlineStart: toIndent(depth) }}
        >
          {children}
        </TableCell>
      </TableRow>
    );
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="heading-lead"
    >
      {children}
    </div>
  );
}
