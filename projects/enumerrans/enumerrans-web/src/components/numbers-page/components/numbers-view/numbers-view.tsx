import { useEffect } from "react";

import { Spinner } from "@codebase/presentation";

import { NumbersDocument } from "../../../../graphql/generated/operations";
import { useApiRead } from "../../hooks/use-api-read/use-api-read";
import { useLevelPage } from "../../hooks/use-level-page/use-level-page";
import { toApiQuery } from "../../numbers-page.utilities";
import { LevelPageStrip } from "../level-page-strip/level-page-strip";
import { QueryFailure } from "../query-failure/query-failure";

import { NumbersList } from "./components/numbers-list/numbers-list";
import { NumbersTable } from "./components/numbers-table/numbers-table";

import type { QueryCatalog, QueryState } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Properties for the NumbersView component.
 */
export interface NumbersViewProperties {
  catalog: QueryCatalog;
  className?: string;
  /** Told the total once read, for the query bar's page strip. */
  onTotal?: (total: number) => void;
  /** The slugs of the headings opened to reach these numbers. */
  path: readonly string[];
  value: QueryState;
}

// 🧩 Component

/**
 * Reads the numbers at a path, and draws them in the layout the query names.
 */
export function NumbersView(
  properties: Readonly<NumbersViewProperties>,
): ReactNode {
  const { catalog, className, onTotal, path, value } = properties;

  // 🪝 Hooks
  const { page, query, setPage, size } = useLevelPage(value, path);
  const { data, error } = useApiRead(NumbersDocument, {
    query: toApiQuery(query, path),
  });
  const total = data?.numbers.pageInfo.total;

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    if (total !== undefined) onTotal?.(total);
  }, [onTotal, total]);

  // 🏁 Early Returns
  if (error !== undefined) {
    return <QueryFailure error={error} />;
  }

  if (data === undefined) {
    return <Spinner aria-label="Loading" />;
  }

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="numbers-view"
    >
      {path.length > 0 ? (
        <LevelPageStrip
          className="mb-2 flex items-center gap-2 text-sm"
          onPageChange={setPage}
          page={page}
          size={size}
          total={total}
        />
      ) : null}
      {value.layout === "table" ? (
        <NumbersTable
          fields={catalog.fields}
          rows={data.numbers.numbers}
          selected={value.selecting?.fields ?? []}
          tags={catalog.tags}
        />
      ) : (
        <NumbersList
          fields={catalog.fields}
          rows={data.numbers.numbers}
          tags={catalog.tags}
        />
      )}
    </div>
  );
}
