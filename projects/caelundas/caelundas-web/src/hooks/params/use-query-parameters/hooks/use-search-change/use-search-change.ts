import type { QueryParameters } from "../../use-query-parameters.types";
import type { UseSearchChangeResult } from "./use-search-change.types";

// 🧩 Hook

/**
 * Gives the writer that lays a change over the link's search.
 */
export function useSearchChange(): UseSearchChangeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { mergeSearch };
}

// 🔏 Private Functions

/**
 * A navigation's search updater: the link as it was, with a change written over it.
 */
function mergeSearch(
  change: Readonly<Partial<QueryParameters>>,
): (previous: QueryParameters) => QueryParameters {
  return (previous) => ({ ...previous, ...change });
}
