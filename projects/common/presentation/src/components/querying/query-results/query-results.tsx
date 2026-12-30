import { useIsFetching } from "@tanstack/react-query";

import { Spinner } from "../../ui/spinner";
import {
  toDefaultPageSize,
  toQueryInput,
} from "../query-bar/query-bar.utilities";

import { HeadingLevel } from "./components/heading-level/heading-level";
import { ResultsTable } from "./components/results-table/results-table";
import { ResultsView } from "./components/results-view/results-view";
import { toRequest } from "./query-results.utilities";

import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../query-bar/query-bar.types";
import type {
  QueryResultsSettings,
  QueryResultsShared,
} from "./query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The catalog and query, and how their results are read and drawn. */
export interface QueryResultsProperties<TRow> extends QueryResultsShared<TRow> {
  /** Only its page sizes and metrics are read. */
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
  // The levels and pages of rows being read, which this counts.
  const reads = useIsFetching({
    predicate: ({ queryKey: [noun, kind] }) =>
      noun === shared.noun && (kind === "levels" || kind === "rows"),
  });

  // 🏗 Setup
  const isReading = reads > 0;
  const isGrouped = shared.depth > 0;
  const settings: QueryResultsSettings<TRow> = {
    ...shared,
    columns: toSpannedColumns(shared),
    defaultPageSize: toDefaultPageSize(catalog.pageSizes),
    layout: shared.value.layout === "table" ? "table" : "list",
    metrics: catalog.metrics ?? [],
    pageSizes: catalog.pageSizes,
    request: toRequest(toQueryInput(shared.value)),
  };
  const content = isGrouped ? (
    <HeadingLevel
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
            columns={shared.columns}
            hasDetail={shared.detail !== undefined}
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

/** The columns a row across the table spans: the details' carets have one too. */
function toSpannedColumns<TRow>({
  columns,
  detail,
}: Readonly<QueryResultsShared<TRow>>): readonly QueryCatalogOption[] {
  return detail === undefined
    ? columns
    : [...columns, { name: "Details", slug: "details" }];
}
