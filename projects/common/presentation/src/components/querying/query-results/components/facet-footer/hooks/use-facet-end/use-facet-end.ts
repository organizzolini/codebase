import type { UseFacetEndResult } from "./use-facet-end.types";

// 🧩 Hook

/**
 * Reads how a facet's rows end.
 */
export function useFacetEnd(): UseFacetEndResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toFacetEnd };
}

// 🔏 Private Functions

/** What ends a facet: its own pager, a status in place of rows, or neither. */
function toFacetEnd(facet: {
  error: Error | undefined;
  isLoading?: boolean;
  page: number;
  path: readonly string[];
  size: number;
  total: number | undefined;
}): { hasStatus: boolean; isPaged: boolean; skipped: number } {
  const { error, isLoading = false, page, path, size, total = 0 } = facet;
  // Rows on the pages before; a page past the last holds none of its own.
  const skipped = (page - 1) * size;

  return {
    // Nothing to say while its skeletons stand, or once it holds rows.
    hasStatus: error !== undefined || (!isLoading && total <= skipped),
    // The query bar pages the top facet. Past the first page, the pager is the
    // way back, however few rows there are.
    isPaged:
      path.length > 0 &&
      facet.total !== undefined &&
      (total > size || page > 1),
    skipped,
  };
}
