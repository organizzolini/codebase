import {
  OpenNoticeRegion,
  QueryFailure,
  QueryResults,
} from "@codebase/presentation";

import { NumberEntry } from "./components/number-entry/number-entry";
import { NumbersQueryBar } from "./components/numbers-query-bar/numbers-query-bar";
import { useNumbersFailure } from "./hooks/use-numbers-failure/use-numbers-failure";
import { useNumbersQuery } from "./hooks/use-numbers-query/use-numbers-query";
import { useNumbersReads } from "./hooks/use-numbers-reads/use-numbers-reads";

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
  const { describeFailure } = useNumbersFailure();
  const { readFacet, readRows } = useNumbersReads();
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
      <NumbersQueryBar
        catalog={catalog}
        icons={false}
        onChange={handleChange}
        onCollapseAll={query.collapseAll}
        onExpandAll={query.expandAll}
        total={query.total}
        value={shown}
      >
        <OpenNoticeRegion notice={query.notice} />
        {unknownError ? (
          <QueryFailure
            className="mt-4"
            error={unknownError}
            {...describeFailure(unknownError)}
          />
        ) : (
          <QueryResults
            catalog={catalog}
            className="mt-4"
            columns={query.headers}
            depth={query.depth}
            describeFailure={describeFailure}
            noun="numbers"
            onChange={handleChange}
            onTotal={query.onTotal}
            readFacet={async (read, path, options) =>
              readFacet(catalog.views, { path, query: read }, options)
            }
            readRows={async (read, path, options) =>
              readRows(catalog.views, { path, query: read }, options)
            }
            renderCard={(row) => (
              <NumberEntry
                attributes={catalog.attributes}
                columns={columns}
                layout="list"
                row={row}
              />
            )}
            renderCells={(row) => (
              <NumberEntry
                attributes={catalog.attributes}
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
      </NumbersQueryBar>
    </div>
  );
}
