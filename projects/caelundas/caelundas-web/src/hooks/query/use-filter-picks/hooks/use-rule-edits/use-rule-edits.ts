import { useMemo } from "react";

import { useRuleLookup } from "../use-rule-lookup/use-rule-lookup";

import type { EventQueryPick } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type {
  EventFilterNode,
  EventFilterRule,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseRuleEditsResult } from "./use-rule-edits.types";

// 🧩 Hook

/**
 * Edits a filter's rules for a pick.
 */
export function useRuleEdits(): UseRuleEditsResult {
  // 🪝 Hooks
  const { toTexts } = useRuleLookup();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    const isRemoved = (
      on: boolean,
      pick: Readonly<EventQueryPick>,
      value: EventFilterRule["value"],
    ): boolean => {
      return (
        on && (!pick.multi || (Array.isArray(value) && value.length === 0))
      );
    };
    const nextValue = (
      target: EventFilterRule | undefined,
      pick: Readonly<EventQueryPick>,
      on: boolean,
    ): EventFilterRule["value"] => {
      if (!pick.multi) {
        return Array.isArray(pick.value) ? [...pick.value] : pick.value;
      }

      const held: (null | number | string)[] = Array.isArray(target?.value)
        ? [...target.value]
        : [];

      return on
        ? held.filter((item) => String(item) !== String(pick.value))
        : [...held, ...toTexts(pick.value)];
    };
    const replaceRule = (
      nodes: readonly EventFilterNode[],
      target: EventFilterRule | undefined,
      next: EventFilterRule | undefined,
    ): EventFilterNode[] => {
      const rules: EventFilterNode[] = [];

      for (const node of nodes) {
        if (target !== undefined && node === target) {
          if (next !== undefined) {
            rules.push(next);
          }
        } else {
          rules.push(node);
        }
      }

      if (target === undefined && next !== undefined) {
        rules.push(next);
      }

      return rules;
    };

    return { isRemoved, nextValue, replaceRule };
  }, [toTexts]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
