import { HeadingLevel } from "./components/heading-level/heading-level";
import { NumbersQueryBar } from "./components/numbers-query-bar/numbers-query-bar";
import { NumbersTable } from "./components/numbers-table/numbers-table";
import { NumbersView } from "./components/numbers-view/numbers-view";
import { QueryFailure } from "./components/query-failure/query-failure";
import { useGroupFilters } from "./hooks/use-group-filters/use-group-filters";
import { useOpenPaths } from "./hooks/use-open-paths/use-open-paths";
import { useResults } from "./hooks/use-results/use-results";
import { ResultsContext } from "./numbers-page.constants";
import {
  findUnknownSlug,
  toChosen,
  toGroupName,
} from "./numbers-page.utilities";

import type {
  NavigationOptions,
  NumbersCatalog,
  NumbersState,
} from "./numbers-page.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersPage component.
 */
export interface NumbersPageProperties {
  catalog: NumbersCatalog;
  className?: string;
  onChange: (next: NumbersState, options?: NavigationOptions) => void;
  value: NumbersState;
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
  const { catalog: filled, failures, loadFilters } = useGroupFilters(catalog);
  const { defaults, handleTotal, results, shown, total } = useResults(
    catalog,
    value,
  );

  // 🏗 Setup
  const layout = value.layout === "table" ? "table" : "list";
  const unknown = findUnknownSlug(filled, value);
  const { changeQuery, collapseAll, expandAll, notice } = useOpenPaths({
    drawn: results.drawn,
    onChange,
    value,
  });
  // Changes come back with the defaults in them, which the reader never chose.
  const handleChange = (
    next: NumbersState,
    options?: NavigationOptions,
  ): void => {
    changeQuery(toChosen(next, value, defaults), options);
  };
  const level = {
    catalog: filled,
    layout,
    onChange: handleChange,
    onTotal: handleTotal,
    path: [],
    value: shown,
  } as const;
  const content =
    defaults.depth > 0 ? (
      <HeadingLevel
        {...level}
        depth={defaults.depth}
      />
    ) : (
      <NumbersView {...level} />
    );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-page"
    >
      <NumbersQueryBar
        catalog={filled}
        failedGroups={Object.keys(failures)}
        icons={false}
        onChange={handleChange}
        onCollapseAll={collapseAll}
        onExpandAll={expandAll}
        onLoadFilters={loadFilters}
        total={total}
        value={shown}
      />
      {/* Fixed, so that it shows however far down the refusal happened; always
          drawn, and its words redrawn each time, so that each is announced. */}
      <div
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-center"
        role="status"
      >
        {notice === undefined ? null : (
          <p
            key={notice.key}
            className="rounded-md border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md"
          >
            {notice.text}
          </p>
        )}
      </div>
      {Object.entries(failures).map(([group, error]) => (
        <QueryFailure
          key={group}
          className="mt-4"
          error={error}
          onRetry={() => {
            loadFilters(group);
          }}
          title={`The filters of ${toGroupName(filled, group)} could not be read`}
        />
      ))}
      <ResultsContext value={results}>
        <div className="mt-4">
          {unknown === undefined ? (
            layout === "table" ? (
              <NumbersTable
                fields={filled.fields}
                isGrouped={defaults.depth > 0}
                selecting={shown.selecting}
              >
                {content}
              </NumbersTable>
            ) : (
              content
            )
          ) : (
            <QueryFailure error={unknown} />
          )}
        </div>
      </ResultsContext>
    </div>
  );
}
