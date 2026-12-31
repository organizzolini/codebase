import { useResultFormat } from "../../../../hooks/use-result-format/use-result-format";

import { ResultsRow } from "./components/results-row/results-row";

import type { QueryResultsSettings } from "../../../../query-results.types";
import type { ReactNode } from "react";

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
  const { cardMinimumWidth, columns, layout, rowKey } = settings;

  // 🪝 Hooks
  const { toCardGrid } = useResultFormat();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns
  if (layout === "table") {
    return rows.map((row) => (
      <ResultsRow
        key={rowKey(row)}
        path={path}
        row={row}
        settings={settings}
      />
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
          <li key={rowKey(row)}>{settings.renderCard(row, columns)}</li>
        ))}
      </ul>
    </div>
  );
}
