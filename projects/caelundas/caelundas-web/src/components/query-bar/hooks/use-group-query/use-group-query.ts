import { useSearch } from "@tanstack/react-router";

import { NO_LEVELS } from "./event-groups.constants";

import type { UseGroupQueryResult } from "./use-group-query.types";

// 🧩 Hook

/**
 * Reads the link's grouping.
 */
export function useGroupQuery(): UseGroupQueryResult {
  // 🪝 Hooks
  const group = useSearch({
    from: "/",
    select: (search) => search.grouping,
    structuralSharing: true,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isDefault: group === undefined, value: group ?? NO_LEVELS };
}
