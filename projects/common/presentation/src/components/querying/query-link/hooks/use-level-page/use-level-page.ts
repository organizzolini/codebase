import { toPathKey } from "../../query-link.utilities";

import type { QueryState } from "../../../query-bar/query-bar.types";
import type { UseLevelPageResult } from "./use-level-page.types";

// 🧩 Hook

/**
 * The page of one level: the query's at the top, and in an opened heading the one `open` holds.
 */
export function useLevelPage(
  value: QueryState,
  path: readonly string[],
  defaultPageSize: number,
): UseLevelPageResult {
  // 🪝 Hooks

  // 🏗 Setup
  const size = value.pagination?.size ?? defaultPageSize;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  // A read is given its page and size, so that none takes a default of its own.
  if (path.length === 0) {
    const pagination = value.pagination ?? { page: 1, size };

    return { page: pagination.page, query: { ...value, pagination }, size };
  }

  const page = value.open?.[toPathKey(path)] ?? 1;

  return { page, query: { ...value, pagination: { page, size } }, size };
}
