import {
  OpenNoticeRegion,
  OptionFailures,
  QueryBar,
  QueryFailure,
  QueryResults,
  useAttributeOptions,
} from "@codebase/presentation";

import { NumberEntry } from "./components/number-entry/number-entry";
import { toMenuCatalog } from "./hooks/use-numbers-query/numbers-catalog.utilities";
import { useNumbersQuery } from "./hooks/use-numbers-query/use-numbers-query";
import {
  describeFailure,
  readFilterOptions,
  readLevel,
  readRows,
} from "./numbers-page.utilities";

import type { NumbersCatalog } from "./numbers-page.types";
import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersPage component.
 */
export interface NumbersPageProperties {
  catalog: NumbersCatalog;
  className?: string;
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  value: QueryState;
}

// 🧩 Component

/**
 * Renders the query bar over one table, or cards, of the numbers it describes, under lazy headings when grouped.
 */
export function NumbersPage(
  properties: Readonly<NumbersPageProperties>,
): ReactNode {
  const { catalog, className, onChange, value } = properties;

  // 🪝 Hooks
  const filled = useAttributeOptions(catalog, readFilterOptions);
  const query = useNumbersQuery(catalog, value, onChange);

  // 🏗 Setup
  const { columns, handleChange, shown, unknownError } = query;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-page"
    >
      <QueryBar
        catalog={toMenuCatalog(filled.catalog, shown.selecting)}
        failedAttributes={Object.keys(filled.failures)}
        icons={false}
        onChange={handleChange}
        onCollapseAll={query.collapseAll}
        onExpandAll={query.expandAll}
        onLoadOptions={filled.loadOptions}
        total={query.total}
        value={shown}
      />
      <OpenNoticeRegion notice={query.notice} />
      <OptionFailures
        catalog={filled.catalog}
        className="mt-4"
        describeFailure={describeFailure}
        failures={filled.failures}
        onRetry={filled.loadOptions}
      />
      {unknownError ? (
        <QueryFailure
          className="mt-4"
          error={unknownError}
          {...describeFailure(unknownError)}
        />
      ) : (
        <QueryResults
          catalog={filled.catalog}
          className="mt-4"
          columns={query.headers}
          depth={query.depth}
          describeFailure={describeFailure}
          noun="numbers"
          onChange={handleChange}
          onTotal={query.onTotal}
          readLevel={readLevel}
          readRows={readRows}
          renderCard={(row) => (
            <NumberEntry
              attributes={filled.catalog.attributes}
              columns={columns}
              layout="list"
              row={row}
            />
          )}
          renderCells={(row) => (
            <NumberEntry
              attributes={filled.catalog.attributes}
              columns={columns}
              layout="table"
              row={row}
            />
          )}
          results={query.results}
          rowKey={(row) => String(row.value)}
          value={shown}
        />
      )}
    </div>
  );
}
