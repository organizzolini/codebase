import { useState } from "react";

import { QueryBar } from "@codebase/presentation";

import { HeadingLevel } from "./components/heading-level/heading-level";
import { NumbersView } from "./components/numbers-view/numbers-view";
import { QueryFailure } from "./components/query-failure/query-failure";
import { useGroupFilters } from "./hooks/use-group-filters/use-group-filters";
import { toGroupName } from "./numbers-page.utilities";

import type { QueryCatalog, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersPage component.
 */
export interface NumbersPageProperties {
  catalog: QueryCatalog;
  className?: string;
  onChange: (next: QueryState) => void;
  value: QueryState;
}

// 🧩 Component

/**
 * Renders the query bar over the numbers it describes: under lazy headings when grouped, else the page of numbers.
 */
export function NumbersPage(
  properties: Readonly<NumbersPageProperties>,
): ReactNode {
  const { catalog, className, onChange, value } = properties;

  // 🪝 Hooks
  const { catalog: filled, failures, loadFilters } = useGroupFilters(catalog);

  const [total, setTotal] = useState<number>();

  // 🏗 Setup
  const isGrouped = (value.grouping?.levels.length ?? 0) > 0;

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
        catalog={filled}
        onChange={onChange}
        onLoadFilters={loadFilters}
        total={total}
        value={value}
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
      {isGrouped ? (
        <HeadingLevel
          catalog={filled}
          className="mt-4"
          onTotal={setTotal}
          path={[]}
          value={value}
        />
      ) : (
        <NumbersView
          catalog={filled}
          className="mt-4"
          onTotal={setTotal}
          path={[]}
          value={value}
        />
      )}
    </div>
  );
}
