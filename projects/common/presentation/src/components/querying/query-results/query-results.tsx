import { useIsFetching } from "@tanstack/react-query";

import { Spinner } from "../../ui/spinner";
import {
  toDefaultPageSize,
  toQueryInput,
} from "../query-bar/query-bar.utilities";

import { FacetSkeleton } from "./components/facet-skeleton/facet-skeleton";
import { HeadingFacet } from "./components/heading-facet/heading-facet";
import { ResultsTable } from "./components/results-table/results-table";
import { ResultsView } from "./components/results-view/results-view";
import { useShownColumns } from "./hooks/use-shown-columns/use-shown-columns";
import { toRequest } from "./query-results.utilities";

import type { QueryCatalog } from "../query-bar/query-bar.types";
import type {
  QueryResultsLayout,
  QueryResultsSettings,
  QueryResultsShared,
} from "./query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The catalog and query, and how their results are read and drawn. */
export interface QueryResultsProperties<TRow> extends QueryResultsShared<TRow> {
  /**
   * Only its attributes, page sizes and metrics are read, and nothing at all
   * while it loads.
   */
  catalog: QueryCatalog;
  className?: string | undefined;
  /** Told the total once read, from `useResults`, for the Page strip. */
  onTotal: (total: number) => void;
}

// 🧩 Component

/**
 * Renders the results of a query as one table, or cards, under lazy headings when grouped.
 */
export function QueryResults<TRow>(
  properties: Readonly<QueryResultsProperties<TRow>>,
): ReactNode {
  const { catalog, className, onTotal, ...shared } = properties;

  // 🪝 Hooks
  const { toShownColumns } = useShownColumns();
  // The facets and pages of rows being read, which this counts.
  const reads = useIsFetching({
    predicate: ({ queryKey: [noun, kind] }) =>
      noun === shared.noun && (kind === "facets" || kind === "rows"),
  });

  // 🏗 Setup
  const isWaiting = catalog.isLoading === true;
  const isReading = isWaiting || reads > 0;
  const isGrouped = shared.depth > 0;
  const hasDetail = shared.detail !== undefined;
  const columns = toShownColumns(
    shared.columns,
    shared.value.grouping?.facets ?? [],
    catalog.attributes,
  );
  const settings: QueryResultsSettings<TRow> = {
    ...shared,
    attributes: catalog.attributes,
    columnCount: columns.length + (hasDetail ? 1 : 0),
    columns,
    defaultPageSize: toDefaultPageSize(catalog.pageSizes),
    layout: toLayout(shared.value.layout),
    metrics: catalog.metrics ?? [],
    pageSizes: catalog.pageSizes,
    request: toRequest(toQueryInput(shared.value)),
  };
  const content = isWaiting ? (
    <FacetSkeleton
      cardMinimumWidth={settings.cardMinimumWidth}
      columnCount={columns.length}
      depth={0}
      holds={isGrouped ? "headings" : "rows"}
      layout={settings.layout}
      size={shared.value.pagination?.size ?? settings.defaultPageSize}
    />
  ) : isGrouped ? (
    <HeadingFacet
      onTotal={onTotal}
      path={[]}
      settings={settings}
    />
  ) : (
    <ResultsView
      onTotal={onTotal}
      path={[]}
      settings={settings}
    />
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="query-results"
    >
      {/* Outside the busy box, which would hold its words back. */}
      {isReading ? <Spinner className="sr-only" /> : null}
      {/* Nor may the browser scroll after a row that its skeletons replace. */}
      <div
        aria-busy={isReading || undefined}
        className={isReading ? "[overflow-anchor:none]" : undefined}
      >
        {settings.layout === "table" ? (
          <ResultsTable
            columns={columns}
            hasDetail={hasDetail}
            isGrouped={isGrouped}
          >
            {content}
          </ResultsTable>
        ) : (
          content
        )}
      </div>
    </div>
  );
}

// 🔏 Private Functions

/** How results are drawn in a layout, as a list in one they do not know. */
function toLayout(layout: string): QueryResultsLayout {
  return layout === "grid" || layout === "table" ? layout : "list";
}
