import { TableCell, TableRow } from "../../../../../../ui/table";
import { useResultFormat } from "../../../../hooks/use-result-format/use-result-format";

import type { QueryResultsSettings } from "../../../../query-results.types";
import type { CSSProperties, ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the ResultsEntries component.
 */
export interface ResultsEntriesProperties<TRow> {
  className?: string;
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
  const { className, path, rows, settings } = properties;
  const { cardMinimumWidth, layout, rowKey } = settings;

  // 🪝 Hooks
  const { toCardGrid, toIndent } = useResultFormat();

  // 🏗 Setup
  // The application draws the cells, so the row indents its row header.
  const indent: CSSProperties & Record<"--query-indent", string> = {
    "--query-indent": toIndent(path.length),
  };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return rows.map((row) => (
      <TableRow
        key={rowKey(row)}
        className="[&>th]:ps-(--query-indent)"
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
      <ul {...toCardGrid(cardMinimumWidth)}>
        {rows.map((row) => (
          <li key={rowKey(row)}>{settings.renderCard(row)}</li>
        ))}
      </ul>
    </div>
  );
}
