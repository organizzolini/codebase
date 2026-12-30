import { toFacetPage } from "../../../query-link/query-link.utilities";
import { useQueryRead } from "../../hooks/use-query-read/use-query-read";
import { toFacetRead } from "../../hooks/use-query-read/use-query-read.utilities";
import { ResultsView } from "../results-view/results-view";

import { HeadingList } from "./components/heading-list/heading-list";

import type { QueryResultsSettings } from "../../query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the HeadingFacet component.
 */
export interface HeadingFacetProperties<TRow> {
  className?: string | undefined;
  /** Told the total once read, for the query bar's page strip. */
  onTotal?: (total: number) => void;
  /** The slugs of the headings opened to reach this facet, outermost first. */
  path: readonly string[];
  settings: QueryResultsSettings<TRow>;
  /** The name of the heading opened to reach this facet. */
  title?: string;
}

// 🧩 Component

/**
 * Reads one grouping facet's headings; an open one draws the next facet, or the rows at the last.
 */
export function HeadingFacet<TRow>(
  properties: Readonly<HeadingFacetProperties<TRow>>,
): ReactNode {
  const { className, onTotal, path, settings, title = "" } = properties;
  const { defaultPageSize, depth, value } = settings;

  // 🪝 Hooks
  const reading = useQueryRead(
    toFacetRead(toFacetPage(value, path, defaultPageSize), settings, path),
    onTotal,
  );

  // 🏗 Setup
  const isLast = path.length + 1 >= depth;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <HeadingList
      className={className}
      path={path}
      reading={reading}
      renderOpen={(next) =>
        isLast ? (
          <ResultsView
            {...next}
            settings={settings}
          />
        ) : (
          <HeadingFacet
            {...next}
            settings={settings}
          />
        )
      }
      settings={settings}
      title={title}
    />
  );
}
