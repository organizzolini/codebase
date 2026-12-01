import type {
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { EventQueryPick } from "../../event-query-menu.types";

// 🔏 Private Functions

/**
 * Whether the filter already holds the pick: the value in the field's rule.
 */
export function isPickOn(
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
 * The filter the menu's rules sit in: one that ANDs them, so a rule narrows the events; an OR of several wraps whole in an AND.
 */
export function scopeFilter(
  filter: Readonly<EventFilterQuery>,
): EventFilterQuery {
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
 * The filter with the pick added, or removed when it is already on: a value joins the field's rule, which goes once it holds none; a single value replaces the rule's.
 */
export function togglePick(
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
 * Whether the rule goes: its pick was on, and a many-valued rule holds nothing else.
 */
function isRemoved(
  on: boolean,
  pick: Readonly<EventQueryPick>,
  value: EventFilterRule["value"],
): boolean {
  return on && (!pick.multi || (Array.isArray(value) && value.length === 0));
}

// 🌎 Public Functions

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

  return on
    ? held.filter((item) => String(item) !== String(pick.value))
    : [...held, ...toTexts(pick.value)];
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
