import { QueryFailure, QueryResults } from "@codebase/presentation";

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
      {unknownError ? (
        <QueryFailure
          error={unknownError}
          {...describeFailure(unknownError)}
        />
      ) : (
        <QueryResults
          catalog={query.catalog}
          columns={query.headers}
          depth={query.depth}
          describeFailure={describeFailure}
          noun="meanders"
          onChange={query.handleChange}
          onTotal={query.onTotal}
          readLevel={readLevel}
          readRows={readRows}
          renderCard={(row) => <code>{row.code}</code>}
          renderCells={(row) => <th scope="row">{row.code}</th>}
          results={query.results}
          rowKey={(row) => row.id}
          value={query.shown}
        />
      )}
    </div>
  );
}
