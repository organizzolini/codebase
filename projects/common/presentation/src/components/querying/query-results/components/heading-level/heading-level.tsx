import { toLevelPage } from "../../../query-link/query-link.utilities";
import { QueryRead } from "../query-read/query-read";
import { toLevelAsked } from "../query-read/query-read.utilities";
import { ResultsView } from "../results-view/results-view";

import { HeadingList } from "./components/heading-list/heading-list";

import type { QueryResultsSettings } from "../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingLevel component.
 */
export interface HeadingLevelProperties<TRow> {
  className?: string | undefined;
  /** True while a level above awaits its page. */
  isBusy?: boolean;
  /** Told the total once read, for the query bar's page strip. */
  onTotal?: (total: number) => void;
  /** The slugs of the headings opened to reach this level, outermost first. */
  path: readonly string[];
  settings: QueryResultsSettings<TRow>;
  /** The name of the heading opened to reach this level. */
  title?: string;
}

// 🧩 Component

/**
 * Reads one grouping level's headings; an open one draws the next level, or the rows at the last.
 */
export function HeadingLevel<TRow>(
  properties: Readonly<HeadingLevelProperties<TRow>>,
): ReactNode {
  const {
    className,
    isBusy = false,
    onTotal,
    path,
    settings,
    title = "",
  } = properties;
  const { defaultPageSize, depth, readLevel, request, results, value } =
    settings;

  // 🪝 Hooks

  // 🏗 Setup
  const level = toLevelPage(value, path, defaultPageSize);
  const asked = toLevelAsked(level, {
    isHeadings: true,
    path,
    request,
  });
  const isLast = path.length + 1 >= depth;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <QueryRead
      asked={asked}
      cache={results.levels}
      onTotal={onTotal}
      read={async () => readLevel(level.query, path)}
    >
      {(reading) => (
        <HeadingList
          className={className}
          isBusy={isBusy}
          path={path}
          reading={reading}
          renderOpen={(next) =>
            isLast ? (
              <ResultsView
                {...next}
                settings={settings}
              />
            ) : (
              <HeadingLevel
                {...next}
                settings={settings}
              />
            )
          }
          settings={settings}
          title={title}
        />
      )}
    </QueryRead>
  );
}
