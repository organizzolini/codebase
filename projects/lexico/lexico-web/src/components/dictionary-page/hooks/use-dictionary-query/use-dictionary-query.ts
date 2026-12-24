import { useEffect } from "react";

import {
  nameOf,
  toChosen,
  useOpenPaths,
  useResults,
} from "@codebase/presentation";

import { useLookupHistory } from "../../../reader/hooks/use-lookup-history/use-lookup-history";
import { DEFAULT_SELECTING } from "../../dictionary-page.constants";
import {
  findSearch,
  toShownQuery,
  toUnknownError,
} from "../../dictionary-page.utilities";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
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
  const { ahead, catalog, onChange, value } = properties;

  // 🪝 Hooks
  const shown = toShownQuery(value);
  const { onTotal, results, total } = useResults<LexemeResult>(shown, ahead);
  const { changeQuery, collapseAll, expandAll, notice } = useOpenPaths({
    drawn: results.drawn,
    onChange,
    value,
  });

  const { recordSearch } = useLookupHistory();

  // 🏗 Setup
  const search = findSearch(value);
  const columns = shown.selecting.attributes;
  const headers = [
    { name: "Lemma", slug: "lemma" },
    ...columns.map((slug) => ({
      name: nameOf(catalog.attributes, slug),
      slug,
    })),
  ];
  const unknownError = toUnknownError(catalog, value);

  // 💪 Handlers
  // Changes come back with the defaults in them, which the reader never chose.
  const handleChange = (
    next: QueryState,
    options?: QueryNavigationOptions,
  ): void => {
    changeQuery(
      toChosen(next, value, { selecting: DEFAULT_SELECTING }),
      options,
    );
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
