import { Spinner } from "@codebase/presentation";

import { NumbersDocument } from "../../../../graphql/generated/operations";
import { useApiRead } from "../../hooks/use-api-read/use-api-read";
import { toApiQuery } from "../../numbers-page.utilities";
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
  const { catalog, className, path, value } = properties;

  // 🪝 Hooks
  const { data, error } = useApiRead(NumbersDocument, {
    query: toApiQuery(value, path),
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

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
      {value.layout === "table" ? (
        <NumbersTable
          fields={catalog.fields}
          rows={data.numbers.numbers}
          selected={value.selecting?.fields ?? []}
        />
      ) : (
        <NumbersList
          fields={catalog.fields}
          rows={data.numbers.numbers}
        />
      )}
    </div>
  );
}
