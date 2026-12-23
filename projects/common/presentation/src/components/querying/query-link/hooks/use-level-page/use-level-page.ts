import { DEFAULT_PAGE_SIZE } from "../../../query-bar/query-bar.constants";
import { toPathKey } from "../use-open-paths/use-open-paths.utilities";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { UseLevelPageResult } from "./use-level-page.types";

// 🧩 Hook

/**
 * The page of one level: the query's at the top, and in an opened heading the one `open` holds.
 */
export function useLevelPage(
  value: QueryState,
  path: readonly string[],
): UseLevelPageResult {
  // 🪝 Hooks

  // 🏗 Setup
  const size = value.pagination?.size ?? DEFAULT_PAGE_SIZE;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  if (path.length === 0) {
    return { page: value.pagination?.page ?? 1, query: value, size };
  }

  const page = value.open?.[toPathKey(path)] ?? 1;

  return { page, query: { ...value, pagination: { page, size } }, size };
}
