import { DEFAULT_SORTS, SORT_KEYS } from "./dictionary-ranking.constants";

import type { DictionarySort } from "../../../dictionary-requests/dictionary-requests.types";
import type { QuerySqlSorting } from "@codebase/persistence";

// 🌎 Public Functions

/** The chosen sorts as the shared builder's, relevance when none sorts lemmas. */
export function sortingOf(sorts: readonly DictionarySort[]): QuerySqlSorting[] {
  const chosen = sorts.filter(({ field }) => SORT_KEYS.has(field));

  return (chosen.length > 0 ? chosen : DEFAULT_SORTS).flatMap(
    ({ field, order }) =>
      (SORT_KEYS.get(field) ?? []).map((key) => ({ field: key, order })),
  );
}

// 🔏 Private Functions
