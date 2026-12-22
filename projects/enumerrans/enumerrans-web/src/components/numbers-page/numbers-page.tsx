import { useState } from "react";

import { QueryBar } from "@codebase/presentation";

import { HeadingLevel } from "./components/heading-level/heading-level";
import { NumbersTable } from "./components/numbers-table/numbers-table";
import { NumbersView } from "./components/numbers-view/numbers-view";
import { QueryFailure } from "./components/query-failure/query-failure";
import { useGroupFilters } from "./hooks/use-group-filters/use-group-filters";
import { ResultsContext } from "./numbers-page.constants";
import {
  collapseLevel,
  expandLevel,
  findUnknownSlug,
  toGroupName,
  toQueryDefaults,
} from "./numbers-page.utilities";

import type {
  NavigationOptions,
  NumbersCatalog,
  Results,
} from "./numbers-page.types";
import type { QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersPage component.
 */
export interface NumbersPageProperties {
  catalog: NumbersCatalog;
  className?: string;
  onChange: (next: QueryState, options?: NavigationOptions) => void;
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
  const { catalog: filled, failures, loadFilters } = useGroupFilters(catalog);

  const [total, setTotal] = useState<number>();
  const [results] = useState<Results>(() => ({
    drawn: new Map(),
    levels: new Map(),
    numbers: new Map(),
  }));

  // 🏗 Setup
  const defaults = toQueryDefaults(catalog, value);
  const { depth } = defaults;
  const selecting = value.selecting ?? defaults.selecting;
  // What is drawn and read; the link keeps only what the reader chose.
  const shown = { ...value, selecting };
  const layout = value.layout === "table" ? "table" : "list";
  const unknown = findUnknownSlug(filled, value);
  // Changes come back with the default in them, which the reader never chose.
  const handleChange = (
    next: QueryState,
    options?: NavigationOptions,
  ): void => {
    const { selecting: chosen, ...rest } = next;

    onChange(chosen === defaults.selecting ? rest : next, options);
  };
  const level = {
    catalog: filled,
    layout,
    onChange: handleChange,
    onTotal: setTotal,
    path: [],
    value: shown,
  } as const;
  const content =
    depth > 0 ? (
      <HeadingLevel
        {...level}
        depth={depth}
      />
    ) : (
      <NumbersView {...level} />
    );

  // 💪 Handlers
  const handleExpandAll = (index: number): void => {
    const drawn = [...results.drawn.values()].flat();

    onChange(expandLevel(value, drawn, index), {
      replace: true,
      resetScroll: false,
    });
  };
  const handleCollapseAll = (index: number): void => {
    onChange(collapseLevel(value, index), {
      replace: true,
      resetScroll: false,
    });
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-page"
    >
      <QueryBar
        catalog={filled}
        failedGroups={Object.keys(failures)}
        onChange={handleChange}
        onCollapseAll={handleCollapseAll}
        onExpandAll={handleExpandAll}
        onLoadFilters={loadFilters}
        total={total}
        value={shown}
      />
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
                selecting={selecting}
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
