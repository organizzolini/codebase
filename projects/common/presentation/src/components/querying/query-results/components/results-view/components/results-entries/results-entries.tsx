import { toPathKey } from "../../../../../query-link/query-link.utilities";
import { ResultCards } from "../../../result-cards/result-cards";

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
 * Renders a page of rows as the application's cells in table rows, or as its cards.
 */
export function ResultsEntries<TRow>(
  properties: Readonly<ResultsEntriesProperties<TRow>>,
): ReactNode {
  const { className, path, rows, settings } = properties;
  const { cardMinimumWidth, columns, layout, rowKey } = settings;

  // 🪝 Hooks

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
      <ResultCards
        cards={rows.map((row) => ({
          key: toPathKey([...path, rowKey(row)]),
          node: settings.renderCard(row, columns),
        }))}
        holds="rows"
        layout={layout}
        minimumWidth={cardMinimumWidth}
        widths={settings.results.widths}
      />
    </div>
  );
}
