import { useMemo } from "react";

import type { EventQueryPick } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type {
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseRuleLookupResult } from "./use-rule-lookup.types";

// 🧩 Hook

/**
 * Finds the rule a pick joins in a filter.
 */
export function useRuleLookup(): UseRuleLookupResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A rule id no top-level node of the filter holds yet.
     */
    const createRuleId = (
      filter: Readonly<EventFilterQuery>,
      fieldId: string,
    ): string => {
      const taken = new Set(
        filter.rules.map((node: EventFilterNode) => node.id),
      );
      let id = `menu-${fieldId}`;

      while (taken.has(id)) {
        id = `${id}-again`;
      }

      return id;
    };
    const findRule = (
      filter: Readonly<EventFilterQuery>,
      fieldId: string,
    ): EventFilterRule | undefined => {
      for (const node of filter.rules) {
        if (
          node.type === "rule" &&
          node.path[0] === fieldId &&
          node.negated !== true
        ) {
          return node;
        }
      }

      return undefined;
    };
    const findTarget = (
      filter: Readonly<EventFilterQuery>,
      pick: Readonly<EventQueryPick>,
    ): EventFilterRule | undefined => {
      const found = findRule(filter, pick.fieldId);

      return found?.operator === pick.operator ||
        (!pick.multi && found !== undefined)
        ? found
        : undefined;
    };
    const toTexts = (value: unknown): string[] => {
      const items: unknown[] = Array.isArray(value) ? value : [value];
      const texts: string[] = [];

      for (const item of items) {
        texts.push(String(item));
      }

      return texts;
    };

    return { createRuleId, findRule, findTarget, toTexts };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
