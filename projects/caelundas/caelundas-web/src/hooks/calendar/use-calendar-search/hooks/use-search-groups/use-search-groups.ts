import { useMemo } from "react";

import { useFilterScope } from "../../../../query/use-filter-picks/hooks/use-filter-scope/use-filter-scope";

import { useGroupRules } from "./hooks/use-group-rules/use-group-rules";
import { useGroupingFromFilter } from "./hooks/use-grouping-from-filter/use-grouping-from-filter";
import { useOwnedValues } from "./hooks/use-owned-values/use-owned-values";

import type { EventFilterQuery } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { CalendarSearch } from "../../calendar-search.types";
import type { UseSearchGroupsResult } from "./use-search-groups.types";

// 🧩 Hook

/**
 * Syncs the grouping and filter in the link.
 */
export function useSearchGroups(): UseSearchGroupsResult {
  // 🪝 Hooks

  const { isSameValues, listGroupPicks, readOwnedField, readValues } =
    useOwnedValues();

  const { scopeFilter } = useFilterScope();

  const { applyGroupRules } = useGroupRules({
    isSameValues,
    listGroupPicks,
    readOwnedField,
    readValues,
    scopeFilter,
  });

  const { syncGroupingFromFilter, toGroupSearch } = useGroupingFromFilter({
    applyGroupRules,
    isSameValues,
    readOwnedField,
    readValues,
    scopeFilter,
  });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The link after a filter change, with the group levels it edited. */
    const toFilterSearch = (
      previous: Readonly<CalendarSearch>,
      filter: EventFilterQuery,
      effectiveFilter: EventFilterQuery,
    ): CalendarSearch => {
      const group = syncGroupingFromFilter(
        { next: filter, previous: previous.filter ?? effectiveFilter },
        previous.group ?? [],
      );

      return {
        ...previous,
        filter,
        ...(previous.group === undefined || group === previous.group
          ? {}
          : { group }),
      };
    };

    return {
      applyGroupRules,
      syncGroupingFromFilter,
      toFilterSearch,
      toGroupSearch,
    };
  }, [applyGroupRules, toGroupSearch, syncGroupingFromFilter]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
