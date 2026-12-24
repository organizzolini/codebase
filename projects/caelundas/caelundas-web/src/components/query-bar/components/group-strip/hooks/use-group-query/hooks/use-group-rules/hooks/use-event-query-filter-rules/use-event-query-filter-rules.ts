import {
  GROUP_RULE_PREFIX,
  OWNED_OPERATORS,
  TAG_FIELD_PREFIX,
} from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.constants";

import type { EventQueryPick } from "../../../../../../../../../calendar-page/components/index-calendar/components/event-menu/event-menu.types";
import type {
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../../../filter-strip/hooks/use-filter-query/event-filters.types";
import type { UseEventQueryFilterRulesResult } from "./use-event-query-filter-rules.types";

// 🧩 Hook

/**
 * Toggles and reads menu picks in the filter, scopes its rules, and tells which the Group facet owns.
 */
export function useEventQueryFilterRules(): UseEventQueryFilterRulesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { isPickOn, readOwnedField, scopeFilter, togglePick };
}

// 🔏 Private Functions

/**
 * A rule id no top-level node of the filter holds yet.
 */
function createRuleId(
  filter: Readonly<EventFilterQuery>,
  fieldId: string,
): string {
  const taken = new Set(filter.rules.map((node: EventFilterNode) => node.id));
  let id = `menu-${fieldId}`;

  while (taken.has(id)) {
    id = `${id}-again`;
  }

  return id;
}

/**
 * The top-level rule on a field, if there is one that is not negated.
 */
function findRule(
  filter: Readonly<EventFilterQuery>,
  fieldId: string,
): EventFilterRule | undefined {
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
}

/**
 * The rule the pick joins: the field's, if its operator is the pick's or the pick holds one value.
 */
function findTarget(
  filter: Readonly<EventFilterQuery>,
  pick: Readonly<EventQueryPick>,
): EventFilterRule | undefined {
  const found = findRule(filter, pick.fieldId);

  return found?.operator === pick.operator ||
    (!pick.multi && found !== undefined)
    ? found
    : undefined;
}

/**
 * Whether the filter already holds the pick: the value in the field's rule.
 */
function isPickOn(
  filter: Readonly<EventFilterQuery>,
  pick: Readonly<EventQueryPick>,
): boolean {
  const rule = findRule(scopeFilter(filter), pick.fieldId);

  if (rule?.operator !== pick.operator) {
    return false;
  }

  const held = toTexts(rule.value);
  const wanted = toTexts(pick.value);

  return pick.multi
    ? wanted.every((text) => held.includes(text))
    : held.join("|") === wanted.join("|");
}

/**
 * Whether the rule goes: its pick was on, and a many-valued rule holds nothing else.
 */
function isRemoved(
  on: boolean,
  pick: Readonly<EventQueryPick>,
  value: EventFilterRule["value"],
): boolean {
  return on && (!pick.multi || (Array.isArray(value) && value.length === 0));
}

/**
 * The rule's value after the pick: the pick's own, or for a many-valued one the rule's values with it added or taken out.
 */
function nextValue(
  target: EventFilterRule | undefined,
  pick: Readonly<EventQueryPick>,
  on: boolean,
): EventFilterRule["value"] {
  if (!pick.multi) {
    return Array.isArray(pick.value) ? [...pick.value] : pick.value;
  }

  const held: (null | number | string)[] = Array.isArray(target?.value)
    ? [...target.value]
    : [];

  if (on) {
    return held.filter((item) => String(item) !== String(pick.value));
  }

  // A tag field's key means every value, so it and a value replace each other.
  const root = pick.fieldId.startsWith(TAG_FIELD_PREFIX)
    ? pick.fieldId.slice(TAG_FIELD_PREFIX.length)
    : undefined;

  return pick.value === root
    ? [...toTexts(pick.value)]
    : [...held.filter((item) => item !== root), ...toTexts(pick.value)];
}

/**
 * The tag field a `group:` union rule mirrors; none when it picks the field itself, which no level owns.
 */
function readOwnedField(node: Readonly<EventFilterNode>): string | undefined {
  if (
    node.type !== "rule" ||
    !node.id.startsWith(GROUP_RULE_PREFIX) ||
    node.negated === true ||
    !OWNED_OPERATORS.has(node.operator)
  ) {
    return undefined;
  }

  const field = String(node.path[0]);

  return node.path.length === 1 &&
    field.startsWith(TAG_FIELD_PREFIX) &&
    !toTexts(node.value).includes(field.slice(TAG_FIELD_PREFIX.length))
    ? field
    : undefined;
}

/**
 * The nodes with the target swapped for the next rule, or dropped when there is none; with no target the next goes last.
 */
function replaceRule(
  nodes: readonly EventFilterNode[],
  target: EventFilterRule | undefined,
  next: EventFilterRule | undefined,
): EventFilterNode[] {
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
}

/** The menu's rules ANDed in one filter, an OR of several wrapped whole. */
function scopeFilter(filter: Readonly<EventFilterQuery>): EventFilterQuery {
  return filter.combinator === "or" && filter.rules.length > 1
    ? {
        combinator: "and",
        id: `${filter.id}-menu`,
        rules: [filter],
        type: "group",
      }
    : filter;
}

/**
 * The filter with a pick added, or removed when on: values join the field's rule.
 */
function togglePick(
  query: Readonly<EventFilterQuery>,
  pick: Readonly<EventQueryPick>,
): EventFilterQuery {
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
}

/**
 * The values as text, so a rule's picks and the menu's compare alike whatever they were typed.
 */
function toTexts(value: unknown): string[] {
  const items: unknown[] = Array.isArray(value) ? value : [value];
  const texts: string[] = [];

  for (const item of items) {
    texts.push(String(item));
  }

  return texts;
}
