import { toChosen, useOpenPaths, useResults } from "@codebase/presentation";

import {
  toShown,
  toUnknownError,
} from "../../components/numbers-query-bar/numbers-catalog.utilities";

import type { NumberRow, NumbersCatalog } from "../../numbers-page.types";
import type { UseNumbersQueryResult } from "./use-numbers-query.types";
import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * The link's query as the page shows it, and a change to it as the link keeps it.
 */
export function useNumbersQuery(
  catalog: NumbersCatalog,
  value: QueryState,
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void,
): UseNumbersQueryResult {
  // 🪝 Hooks
  const { columns, defaults, headers, shown } = toShown(catalog, value);
  const { onTotal, results, total } = useResults<NumberRow>(shown);
  const { changeQuery, collapseAll, expandAll, notice } = useOpenPaths({
    drawn: results.drawn,
    onChange,
    value,
  });

  // 🏗 Setup
  const unknownError = toUnknownError(catalog, value);

  // 💪 Handlers
  // Changes come back with the defaults in them, which the reader never chose.
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    changeQuery(toChosen(next, value, defaults), options);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    collapseAll,
    columns,
    depth: defaults.depth,
    expandAll,
    handleChange,
    headers,
    notice,
    onTotal,
    results,
    shown,
    total,
    unknownError,
  };
}
