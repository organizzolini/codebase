import { DEFAULT_PAGE_SIZE } from "@codebase/presentation";

import { toPathKey } from "../use-open-paths/use-open-paths.utilities";

import type { NumbersState } from "../../numbers-page.types";
import type { UseLevelPageResult } from "./use-level-page.types";

// 🧩 Hook

/**
 * The page of one level: the query's at the top, and in an opened heading the one `open` holds.
 */
export function useLevelPage(
  value: NumbersState,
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
