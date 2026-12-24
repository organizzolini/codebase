import {
  nameOf,
  toChosen,
  useOpenPaths,
  useResults,
} from "@codebase/presentation";

import { DEFAULT_SELECTING } from "../../dictionary-page.constants";
import { toUnknownError } from "../../dictionary-page.utilities";

import type { LexemeResult } from "../../../lexeme-card/lexeme-card.types";
import type { UseDictionaryQueryResult } from "./use-dictionary-query.types";
import type {
  QueryCatalog,
  QueryNavigationOptions,
  QueryState,
} from "@codebase/presentation";

// 🧩 Hook

/**
 * The link's query as the page shows it, and a change to it as the link keeps it.
 */
export function useDictionaryQuery(
  catalog: QueryCatalog,
  value: QueryState,
  onChange: (next: QueryState, options?: QueryNavigationOptions) => void,
): UseDictionaryQueryResult {
  // 🪝 Hooks
  const shown = { ...value, selecting: value.selecting ?? DEFAULT_SELECTING };
  const { onTotal, results, total } = useResults<LexemeResult>(shown);
  const { changeQuery, collapseAll, expandAll, notice } = useOpenPaths({
    drawn: results.drawn,
    onChange,
    value,
  });

  // 🏗 Setup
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
