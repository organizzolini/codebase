import { useEffect } from "react";

import {
  useOpenPaths,
  useQueryCatalog,
  useQuerySlices,
  useResults,
} from "@codebase/presentation";

import { useLookupHistory } from "../../../reader/hooks/use-lookup-history/use-lookup-history";
import { NOUN } from "../../dictionary-page.constants";
import { findSearch } from "../../dictionary-page.utilities";
import { useResultsShape } from "../use-results-shape/use-results-shape";

import type {
  UseDictionaryQueryOptions,
  UseDictionaryQueryResult,
} from "./use-dictionary-query.types";
import type {
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * The link's query as the page shows it, and a change to it as the link keeps it.
 */
export function useDictionaryQuery(
  properties: Readonly<UseDictionaryQueryOptions>,
): UseDictionaryQueryResult {
  const { catalog, onChange, value } = properties;

  // 🪝 Hooks
  const { nameOf } = useQueryCatalog();
  const { findUnknownSlug, toChosen } = useQuerySlices();
  const { toResultsShape, toShownQuery, toUnknownError } = useResultsShape();
  const shown = toShownQuery(catalog, value);
  const { onTotal, results, total } = useResults(NOUN, shown);
  const { changeQuery, collapseAll, expandAll, notice } = useOpenPaths({
    drawn: results.drawn,
    onChange,
    value,
  });

  const { recordSearch } = useLookupHistory();

  // 🏗 Setup
  const search = findSearch(value);
  const columns = shown.selecting.attributes;
  const { depth, headers } = toResultsShape(catalog, shown, nameOf);
  const unknownError = toUnknownError(catalog, value, findUnknownSlug);

  // 💪 Handlers
  // Changes come back with the defaults in them, which the reader never chose.
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    const read =
      catalog.isLoading === true
        ? undefined
        : { selecting: catalog.defaultSelecting };

    changeQuery(toChosen(next, value, read), options);
  };

  // ♻️ Lifecycle
  // After the hook's own load of the history, so the search joins it.
  useEffect(() => {
    recordSearch(search);
  }, [recordSearch, search]);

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
