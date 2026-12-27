import type { QueryReadKey } from "../../use-query-read.types";
import type { UseLevelReadsResult } from "./use-level-reads.types";
import type { QueryClient } from "@tanstack/react-query";

// 🧩 Hook

/**
 * Finds the total a page's read holds.
 */
export function useLevelReads(): UseLevelReadsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { findPageTotal };
}

// 🔏 Private Functions

/** The total of a level or its rows, from any page of it the client holds. */
function findPageTotal(
  client: QueryClient,
  queryKey: QueryReadKey,
): number | undefined {
  // Without its page and size: every page has the same total.
  const pages = client.getQueriesData<{ total: number }>({
    queryKey: queryKey.slice(0, 3),
  });

  // A loop rather than a callback keeps the call stacks shallow.
  for (const [, answer] of pages) {
    if (answer !== undefined) return answer.total;
  }

  return undefined;
}
