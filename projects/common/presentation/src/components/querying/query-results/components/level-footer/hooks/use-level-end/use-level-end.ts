import type { UseLevelEndResult } from "./use-level-end.types";

// 🧩 Hook

/**
 * Reads how a level's rows end.
 */
export function useLevelEnd(): UseLevelEndResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toLevelEnd };
}

// 🔏 Private Functions

/** What ends a level: its own pager, a status in place of rows, or neither. */
function toLevelEnd(level: {
  error: Error | undefined;
  isLoading?: boolean;
  page: number;
  path: readonly string[];
  size: number;
  total: number | undefined;
}): { hasStatus: boolean; isPaged: boolean; skipped: number } {
  const { error, isLoading = false, page, path, size, total = 0 } = level;
  // Rows on the pages before; a page past the last holds none of its own.
  const skipped = (page - 1) * size;

  return {
    // Nothing to say while its skeletons stand, or once it holds rows.
    hasStatus: error !== undefined || (!isLoading && total <= skipped),
    // The query bar pages the top level. Past the first page, the pager is the
    // way back, however few rows there are.
    isPaged:
      path.length > 0 &&
      level.total !== undefined &&
      (total > size || page > 1),
    skipped,
  };
}
