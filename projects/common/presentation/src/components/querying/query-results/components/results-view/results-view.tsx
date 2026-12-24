import { toLevelPage } from "../../../query-link/query-link.utilities";
import { LevelFooter } from "../level-footer/level-footer";
import { QueryRead } from "../query-read/query-read";
import { toRowsRead } from "../query-read/query-read.utilities";

import { ResultsEntries } from "./components/results-entries/results-entries";

import type { QueryResultsSettings } from "../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the ResultsView component.
 */
export interface ResultsViewProperties<TRow> {
  className?: string;
  /** Told the total once read, for the query bar's page strip. */
  onTotal?: (total: number) => void;
  /** The slugs of the headings opened to reach these rows. */
  path: readonly string[];
  settings: QueryResultsSettings<TRow>;
  /** The name of the heading opened to reach these rows. */
  title?: string;
}

// 🧩 Component

/**
 * Reads the rows at a path, and draws them as table rows or cards.
 */
export function ResultsView<TRow>(
  properties: Readonly<ResultsViewProperties<TRow>>,
): ReactNode {
  const {
    className = "flex flex-col gap-2",
    onTotal,
    path,
    settings,
    title = "",
  } = properties;

  const { defaultPageSize, layout, value } = settings;

  // 🪝 Hooks

  // 🏗 Setup
  const level = toLevelPage(value, path, defaultPageSize);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryRead
      onTotal={onTotal}
      options={toRowsRead(level, settings, path)}
    >
      {({ data, error, isLoading, retry, total }) => {
        // A failed page draws none of the last one.
        const content = (
          <>
            {error === undefined && data !== undefined ? (
              <ResultsEntries
                path={path}
                rows={data.rows}
                settings={settings}
              />
            ) : null}
            <LevelFooter
              error={error}
              holds="rows"
              isGrouped={path.length > 0}
              isLoading={isLoading}
              onRetry={retry}
              path={path}
              settings={settings}
              title={title}
              total={total}
            />
          </>
        );

        return layout === "table" ? (
          content
        ) : (
          <div
            className={className}
            data-testid="results-view"
          >
            {content}
          </div>
        );
      }}
    </QueryRead>
  );
}
