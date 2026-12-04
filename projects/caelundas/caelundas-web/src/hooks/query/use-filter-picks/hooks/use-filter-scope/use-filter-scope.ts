import { useMemo } from "react";

import type { EventFilterQuery } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseFilterScopeResult } from "./use-filter-scope.types";

// 🧩 Hook

/**
 * Scopes a filter to the rules that pick a tag.
 */
export function useFilterScope(): UseFilterScopeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The menu's rules ANDed in one filter. */
    const scopeFilter = (
      filter: Readonly<EventFilterQuery>,
    ): EventFilterQuery => {
      return filter.combinator === "or" && filter.rules.length > 1
        ? {
            combinator: "and",
            id: `${filter.id}-menu`,
            rules: [filter],
            type: "group",
          }
        : filter;
    };

    return { scopeFilter };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
