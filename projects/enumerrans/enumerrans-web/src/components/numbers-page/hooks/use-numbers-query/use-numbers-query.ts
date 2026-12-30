import {
  useOpenPaths,
  useQueryCatalog,
  useQuerySlices,
  useResults,
} from "@codebase/presentation";

import { useNumbersShape } from "../../components/numbers-query-bar/hooks/use-numbers-shape/use-numbers-shape";

import type { NumbersCatalog } from "../../numbers-page.types";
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
  const { nameOf } = useQueryCatalog();
  const { findUnknownSlug, toChosen } = useQuerySlices();
  const { toShown, toUnknownError } = useNumbersShape();
  const { columns, defaults, headers, shown } = toShown(catalog, value, nameOf);
  const { onTotal, results, total } = useResults("numbers", shown);
  const { changeQuery, collapseAll, expandAll, notice } = useOpenPaths({
    drawn: results.drawn,
    onChange,
    value,
  });

  // 🏗 Setup
  const unknownError = toUnknownError(catalog, value, findUnknownSlug);

  // 💪 Handlers
  // Changes come back with the defaults in them, which the reader never chose.
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    const read = catalog.isLoading === true ? undefined : defaults;

    changeQuery(toChosen(next, value, read), options);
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
