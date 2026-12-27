import { toReadKey } from "../../use-query-read.utilities";

import type {
  QueryReadKey,
  QueryReadSettings,
} from "../../use-query-read.types";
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
  return { findHeldTotal, findPageTotal };
}

// 🔏 Private Functions

/** The total of the top level or rows a query shows, from any page held. */
function findHeldTotal(
  client: QueryClient,
  settings: Readonly<Pick<QueryReadSettings, "noun" | "value">>,
  request: string,
): number | undefined {
  const { noun, value } = settings;
  const level = { page: 1, query: value, size: 0 };

  // Only the application knows whether a view groups the query; one of the two
  // is ever read.
  for (const kind of ["levels", "rows"] as const) {
    const total = findPageTotal(
      client,
      toReadKey({ kind, level, noun, path: [], request }),
    );

    if (total !== undefined) return total;
  }

  return undefined;
}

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
