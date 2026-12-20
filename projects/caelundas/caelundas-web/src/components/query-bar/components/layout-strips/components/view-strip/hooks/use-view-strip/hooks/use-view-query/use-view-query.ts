import { useSearch } from "@tanstack/react-router";

import type { UseViewQueryResult, ViewQuery } from "./use-view-query.types";

// 🧩 Hook

/**
 * Reads the link's filter, group and sort.
 */
export function useViewQuery(): UseViewQueryResult {
  // 🪝 Hooks
  const value: ViewQuery = useSearch({
    from: "/",
    select: ({ filter, group, sort }) => ({ filter, group, sort }),
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { value };
}
