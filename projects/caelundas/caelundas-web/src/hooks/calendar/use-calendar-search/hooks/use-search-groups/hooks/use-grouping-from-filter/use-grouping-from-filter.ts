import { useMemo } from "react";

import type { EventFilterQuery } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
  EventGroupLevel,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CalendarSearch } from "../../../../calendar-search.types";
import type {
  UseGroupingFromFilterDependencies,
  UseGroupingFromFilterResult,
} from "./use-grouping-from-filter.types";

// 🧩 Hook

/**
 * Holds toGroupSearch, listOwnedValues, syncLevel, syncGroupingFromFilter.
 */
export function useGroupingFromFilter(
  dependencies: Readonly<UseGroupingFromFilterDependencies>,
): UseGroupingFromFilterResult {
  // 🪝 Hooks
  const {
    applyGroupRules,
    isSameValues,
    readOwnedField,
    readValues,
    scopeFilter,
  } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The link after a grouping change, its filter rules following the tags.
     */
    const toGroupSearch = (
      previous: Readonly<CalendarSearch>,
      group: EventGrouping,
      context: Readonly<{
        effectiveFilter: EventFilterQuery;
        fields: readonly EventGroupField[];
      }>,
    ): CalendarSearch => {
      const base = previous.filter ?? context.effectiveFilter;
      const filter = applyGroupRules(base, group, context.fields);

      return {
        ...previous,
        group: group.length === 0 ? undefined : group,
        ...(filter === base ? {} : { filter }),
      };
    };
    /** The values of each rule the Group facet owns, by root field. */
    const listOwnedValues = (
      filter: Readonly<EventFilterQuery>,
    ): Map<string, string[]> => {
      const owned = new Map<string, string[]>();

      for (const node of scopeFilter(filter).rules) {
        const field = readOwnedField(node);

        if (field !== undefined && node.type === "rule" && !owned.has(field)) {
          owned.set(field, readValues(node));
        }
      }

      return owned;
    };
    /** A level moved to its owned rule's tags, or the whole root. */
    const syncLevel = (
      level: EventGroupLevel,
      rules: Readonly<{
        after: ReadonlyMap<string, string[]>;
        before: ReadonlyMap<string, string[]>;
      }>,
    ): EventGroupLevel => {
      const was = rules.before.get(level.field);
      const now = rules.after.get(level.field);

      if (
        level.tags === undefined ||
        was === undefined ||
        (now !== undefined && isSameValues(now, was))
      ) {
        return level;
      }

      return now === undefined || now.length === 0
        ? { field: level.field }
        : { ...level, tags: now };
    };
    /**
     * The grouping after a filter change: owned levels take their rule's tags.
     */
    const syncGroupingFromFilter = (
      change: Readonly<{ next: EventFilterQuery; previous: EventFilterQuery }>,
      grouping: EventGrouping,
    ): EventGrouping => {
      const before = listOwnedValues(change.previous);

      if (before.size === 0) {
        return grouping;
      }

      const rules = { after: listOwnedValues(change.next), before };
      const levels: EventGroupLevel[] = [];
      let changed = false;

      for (const level of grouping) {
        const synced = syncLevel(level, rules);

        changed = changed || synced !== level;
        levels.push(synced);
      }

      return changed ? levels : grouping;
    };

    return { syncGroupingFromFilter, toGroupSearch };
  }, [applyGroupRules, scopeFilter, readOwnedField, readValues, isSameValues]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
