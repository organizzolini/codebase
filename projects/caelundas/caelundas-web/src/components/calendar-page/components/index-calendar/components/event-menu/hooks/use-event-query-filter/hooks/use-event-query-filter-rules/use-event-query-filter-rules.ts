import type { EventQueryPick } from "../../../../event-menu.types";
import type { UseEventQueryFilterRulesResult } from "./use-event-query-filter-rules.types";
import type { QueryFilterRule } from "@codebase/presentation";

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
 * The rule the pick joins: the field's of its operator, or any for a one-value pick. Alternatives and exclusions stay as they are.
 */
function findTarget(
  filter: readonly QueryFilterRule[],
  pick: Readonly<EventQueryPick>,
): QueryFilterRule | undefined {
  for (const rule of filter) {
    // A duration's minutes and its units are rules apart.
    if (
      rule.field === pick.fieldId &&
      rule.either === undefined &&
      isNumbers(rule.values) === isNumbers(pick.values) &&
      (!pick.multi || (rule.operator === pick.operator && !rule.negated))
    ) {
      return rule;
    }
  }

  return undefined;
}

/** Whether values are all numbers, such as minutes. */
function isNumbers(values: readonly string[]): boolean {
  return values.every((value) => !Number.isNaN(Number(value)));
}

/**
 * Whether the filter already holds the pick: the value in the field's rule.
 */
function isPickOn(
  filter: readonly QueryFilterRule[],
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
  target: QueryFilterRule | undefined,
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
  filter: readonly QueryFilterRule[],
  pick: Readonly<EventQueryPick>,
): QueryFilterRule[] {
  const target = findTarget(filter, pick);
  const values = nextValues(target, pick, isPickOn(filter, pick));
  const next: QueryFilterRule[] =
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
