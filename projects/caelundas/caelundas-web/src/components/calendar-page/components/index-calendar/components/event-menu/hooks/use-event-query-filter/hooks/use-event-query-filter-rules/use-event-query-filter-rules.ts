import type { FilterRule } from "../../../../../../../../../calendar-frame/events-api.types";
import type { EventQueryPick } from "../../../../event-menu.types";
import type { UseEventQueryFilterRulesResult } from "./use-event-query-filter-rules.types";

// 🧩 Hook

/**
 * Decides whether a menu pick is on, and toggles its rule in the filter.
 */
export function useEventQueryFilterRules(): UseEventQueryFilterRulesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isPickOn, togglePick };
}

// 🔏 Private Functions

/**
 * The rule the pick joins: the field's of its operator, or any of the field's for a pick holding one value.
 */
function findTarget(
  filter: readonly FilterRule[],
  pick: Readonly<EventQueryPick>,
): FilterRule | undefined {
  for (const rule of filter) {
    if (
      rule.field === pick.fieldId &&
      (!pick.multi || rule.operator === pick.operator)
    ) {
      return rule;
    }
  }

  return undefined;
}

/**
 * Whether the filter already holds the pick: the value in the field's rule.
 */
function isPickOn(
  filter: readonly FilterRule[],
  pick: Readonly<EventQueryPick>,
): boolean {
  const rule = findTarget(filter, pick);

  if (rule?.operator !== pick.operator) {
    return false;
  }

  return pick.multi
    ? pick.values.every((value) => rule.values.includes(value))
    : rule.values.join("|") === pick.values.join("|");
}

/**
 * The values after the pick: the pick's own, or for a many-valued one the rule's with it added or taken out.
 */
function nextValues(
  target: FilterRule | undefined,
  pick: Readonly<EventQueryPick>,
  on: boolean,
): string[] {
  if (!pick.multi) {
    return on ? [] : [...pick.values];
  }

  const held = target?.values ?? [];

  if (on) return held.filter((value) => !pick.values.includes(value));

  // A field's own key means every value, so it and a value replace each other.
  return pick.values.includes(pick.fieldId)
    ? [...pick.values]
    : [...held.filter((value) => value !== pick.fieldId), ...pick.values];
}

/**
 * The filter with a pick added, or removed when on: values join the field's rule.
 */
function togglePick(
  filter: readonly FilterRule[],
  pick: Readonly<EventQueryPick>,
): FilterRule[] {
  const target = findTarget(filter, pick);
  const values = nextValues(target, pick, isPickOn(filter, pick));
  const next: FilterRule[] =
    values.length === 0
      ? []
      : [{ field: pick.fieldId, operator: pick.operator, values }];
  const rules = [...filter];

  rules.splice(
    target === undefined ? rules.length : rules.indexOf(target),
    target === undefined ? 0 : 1,
    ...next,
  );

  return rules;
}
