import { DEFAULT_SORTS, SORT_COLUMNS } from "./dictionary-ranking.constants";

import type { DictionarySort } from "../../../dictionary-requests/dictionary-requests.types";
import type { AnalyticalSort } from "@codebase/persistence";

// 🌎 Public Functions

/** The chosen sorts, then the lemma and id, so the order is total. */
export function orderOf(sorts: readonly DictionarySort[]): AnalyticalSort {
  // `count` orders headings only.
  const chosen = sorts.filter(({ field }) => SORT_COLUMNS.has(field));
  const levels = (chosen.length > 0 ? chosen : DEFAULT_SORTS).flatMap(
    ({ field, order }) => {
      const direction = order === "ascending" ? "asc" : "desc";
      const column = String(SORT_COLUMNS.get(field));
      const tie = field === "alphabetical" ? [`lemma ${direction}`] : [];

      return [`${column} ${direction} nulls last`, ...tie];
    },
  );

  return [...levels, "sort_lemma", "lemma", "id"];
}

// 🔏 Private Functions
