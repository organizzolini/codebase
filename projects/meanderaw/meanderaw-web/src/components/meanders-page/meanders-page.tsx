import {
  OpenNoticeRegion,
  QueryBar,
  QueryFailure,
  QueryResults,
} from "@codebase/presentation";

import { MeanderEntry } from "./components/meander-entry/meander-entry";
import { useMeandersQuery } from "./hooks/use-meanders-query/use-meanders-query";
import {
  describeFailure,
  readLevel,
  readRows,
} from "./meanders-page.utilities";

import type { MeandersCatalog } from "./meanders-page.types";
import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the MeandersPage component.
 */
export interface MeandersPageProperties {
  catalog: MeandersCatalog;
  className?: string;
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void;
  value: QueryState;
}

// 🧩 Component

/**
 * Renders the meanders a query describes, under lazy headings when grouped.
 */
export function MeandersPage(
  properties: Readonly<MeandersPageProperties>,
): ReactNode {
  const { catalog, className, onChange, value } = properties;

  // 🪝 Hooks
  const query = useMeandersQuery(catalog, value, onChange);

  // 🏗 Setup
  const { unknownError } = query;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="meanders-page"
    >
      <QueryBar
        catalog={query.catalog}
        // Values are numbers, so a search result has to say whose.
        menus={{ noteBranches: true }}
        onChange={query.handleChange}
        onCollapseAll={query.collapseAll}
        onExpandAll={query.expandAll}
        total={query.total}
        value={query.shown}
      />
      <div data-testid="meanders-results">
        <OpenNoticeRegion notice={query.notice} />
        {unknownError ? (
          <QueryFailure
            className="mt-4"
            error={unknownError}
            {...describeFailure(unknownError)}
          />
        ) : (
          <QueryResults
            cardMinimumWidth="24rem"
            catalog={query.catalog}
            className="mt-4"
            columns={query.headers}
            depth={query.depth}
            describeFailure={describeFailure}
            noun="meanders"
            onChange={query.handleChange}
            onTotal={query.onTotal}
            readLevel={readLevel}
            readRows={readRows}
            renderCard={(meander) => (
              <MeanderEntry
                attributes={query.catalog.attributes}
                layout="list"
                meander={meander}
                repeats={query.repeats}
                selected={query.selected}
              />
            )}
            renderCells={(meander) => (
              <MeanderEntry
                attributes={query.catalog.attributes}
                layout="table"
                meander={meander}
                repeats={query.repeats}
                selected={query.selected}
              />
            )}
            results={query.results}
            rowKey={(meander) => meander.id}
            value={query.shown}
          />
        )}
      </div>
    </div>
  );
}
