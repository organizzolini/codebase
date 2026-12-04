import { useMemo } from "react";

import { scopeFilter } from "../../../components/calendar-events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities";

import { useRuleEdits } from "./hooks/use-rule-edits/use-rule-edits";
import { useRuleLookup } from "./hooks/use-rule-lookup/use-rule-lookup";

import type { EventQueryPick } from "../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type {
  EventFilterQuery,
  EventFilterRule,
} from "../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseFilterPicksResult } from "./use-filter-picks.types";

// 🧩 Hook

/**
 * Tells whether a pick is on, and toggles it in a filter.
 */
export function useFilterPicks(): UseFilterPicksResult {
  // 🪝 Hooks
  const { createRuleId, findRule, findTarget, toTexts } = useRuleLookup();
  const { isRemoved, nextValue, replaceRule } = useRuleEdits();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const isPickOn = (
      filter: Readonly<EventFilterQuery>,
      pick: Readonly<EventQueryPick>,
    ): boolean => {
      const rule = findRule(scopeFilter(filter), pick.fieldId);

      if (rule?.operator !== pick.operator) {
        return false;
      }

      const held = toTexts(rule.value);
      const wanted = toTexts(pick.value);

      return pick.multi
        ? wanted.every((text) => held.includes(text))
        : held.join("|") === wanted.join("|");
    };
    const togglePick = (
      query: Readonly<EventFilterQuery>,
      pick: Readonly<EventQueryPick>,
    ): EventFilterQuery => {
      const filter = scopeFilter(query);
      const target = findTarget(filter, pick);
      const on = isPickOn(query, pick);
      const value = nextValue(target, pick, on);
      const next: EventFilterRule = {
        id: target?.id ?? createRuleId(filter, pick.fieldId),
        operator: pick.operator,
        path: [pick.fieldId],
        type: "rule",
        value,
      };

      return {
        ...filter,
        rules: replaceRule(
          filter.rules,
          target,
          isRemoved(on, pick, value) ? undefined : next,
        ),
      };
    };

    return { isPickOn, togglePick };
  }, [
    findRule,
    toTexts,
    findTarget,
    createRuleId,
    nextValue,
    replaceRule,
    isRemoved,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
