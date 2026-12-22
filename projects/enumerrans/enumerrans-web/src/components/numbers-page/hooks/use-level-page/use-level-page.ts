import { useState } from "react";

import { DEFAULT_PAGE_SIZE } from "@codebase/presentation";

import type { UseLevelPageResult } from "./use-level-page.types";
import type { QueryState } from "@codebase/presentation";

// 🧩 Hook

/**
 * The page of one level: the URL's at the top, and a page of its own, from 1, in an opened heading.
 */
export function useLevelPage(
  value: QueryState,
  path: readonly string[],
): UseLevelPageResult {
  // 🪝 Hooks
  // Keyed by the query it was chosen under, so a changed query starts again at page 1.
  const [chosen, setChosen] = useState({ key: "", page: 1 });

  // 🏗 Setup
  const size = value.pagination?.size ?? DEFAULT_PAGE_SIZE;
  const key = JSON.stringify({ ...value, pagination: size });
  const page = chosen.key === key ? chosen.page : 1;

  // 💪 Handlers
  const setPage = (next: number): void => {
    setChosen({ key, page: next });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  if (path.length === 0) {
    return { page: value.pagination?.page ?? 1, query: value, setPage, size };
  }

  return {
    page,
    query: { ...value, pagination: { page, size } },
    setPage,
    size,
  };
}
