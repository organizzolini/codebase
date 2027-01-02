import {
  useOpenPaths,
  useQueryCatalog,
  useQuerySlices,
  useResults,
  useShownView,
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
  const { findOption, nameOf } = useQueryCatalog();
  const { findRequired, findUnknownSlug, toChosen } = useQuerySlices();
  const { toShownView } = useShownView();
  const { toLinked, toShown, toUnknownError } = useNumbersShape();
  const { columns, depth, headers, shown } = toShown(catalog, value, nameOf);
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
    const defaults =
      catalog.isLoading === true
        ? undefined
        : { selecting: catalog.defaultSelecting };

    const { required } = findRequired(next.filtering?.rules ?? [], catalog);
    const view = toShownView(catalog.views, next, { findOption, required });
    const linked = toLinked(catalog.views, next, view);

    changeQuery(toChosen(linked, value, defaults), options);
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    collapseAll,
    columns,
    depth,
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
