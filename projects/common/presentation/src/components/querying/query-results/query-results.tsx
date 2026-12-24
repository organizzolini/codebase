import {
  toDefaultPageSize,
  toQueryInput,
} from "../query-bar/query-bar.utilities";

import { HeadingLevel } from "./components/heading-level/heading-level";
import { ResultsTable } from "./components/results-table/results-table";
import { ResultsView } from "./components/results-view/results-view";
import { toRequest } from "./query-results.utilities";

import type { QueryCatalog } from "../query-bar/query-bar.types";
import type {
  QueryResultsSettings,
  QueryResultsShared,
} from "./query-results.types";
import type { ReactNode } from "react";

// 🔖 Type

/** The catalog and query, and how their results are read and drawn. */
export interface QueryResultsProperties<TRow> extends QueryResultsShared<TRow> {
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

  // 🏗 Setup
  const isGrouped = shared.depth > 0;
  const settings: QueryResultsSettings<TRow> = {
    ...shared,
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
      {settings.layout === "table" ? (
        <ResultsTable
          columns={settings.columns}
          isGrouped={isGrouped}
        >
          {content}
        </ResultsTable>
      ) : (
        content
      )}
    </div>
  );
}
