import { TableCell, TableRow } from "../../../../../../ui/table";
import { toBusyClassName, toIndent } from "../../../../query-results.utilities";

import type { QueryResultsSettings } from "../../../../query-results.types";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the ResultsEntries component.
 */
export interface ResultsEntriesProperties<TRow> {
  className?: string;
  /** True while the next page is awaited. */
  isBusy?: boolean;
  /** The slugs of the headings opened to reach these rows. */
  path: readonly string[];
  rows: readonly TRow[];
  settings: QueryResultsSettings<TRow>;
}

// 🧩 Component

/**
 * Renders a page of rows as the application's cells in table rows, or as its cards in a grid.
 */
export function ResultsEntries<TRow>(
  properties: Readonly<ResultsEntriesProperties<TRow>>,
): ReactNode {
  const { className, isBusy = false, path, rows, settings } = properties;
  const { cardMinimumWidth = "12rem", layout, rowKey } = settings;

  // 🪝 Hooks

  // 🏗 Setup
  // The application draws the cells, so the row indents its row header.
  const indent: CSSProperties & Record<"--query-indent", string> = {
    "--query-indent": toIndent(path.length),
  };
  const grid: CSSProperties & Record<"--query-card-width", string> = {
    "--query-card-width": cardMinimumWidth,
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return rows.map((row) => (
      <TableRow
        key={rowKey(row)}
        aria-busy={isBusy || undefined}
        className={toBusyClassName(isBusy, "[&>th]:ps-(--query-indent)")}
        style={indent}
      >
        {/* Under a heading, the first column is the carets'. */}
        {path.length > 0 ? <TableCell /> : null}
        {settings.renderCells(row)}
      </TableRow>
    ));
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="results-entries"
    >
      <ul
        aria-busy={isBusy || undefined}
        className={toBusyClassName(
          isBusy,
          "grid grid-cols-[repeat(auto-fill,minmax(min(var(--query-card-width),100%),1fr))] gap-2",
        )}
        style={grid}
      >
        {rows.map((row) => (
          <li key={rowKey(row)}>{settings.renderCard(row)}</li>
        ))}
      </ul>
    </div>
  );
}
