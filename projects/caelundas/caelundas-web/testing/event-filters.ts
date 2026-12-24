import type {
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../src/components/query-bar/components/filter-strip/hooks/use-filter-query/event-filters.types";

/**
 * A rule on any field by its id, complete unless a test leaves something
 * out, such as `fieldRule("hour", "between", [22, 23])`.
 */
export function fieldRule(
  field: string,
  operator: string,
  value: EventFilterRule["value"],
  overrides: Partial<EventFilterRule> = {},
): EventFilterRule {
  return {
    id: `${field}-${operator}`,
    operator,
    path: [field],
    type: "rule",
    value,
    ...overrides,
  };
}

/**
 * Nodes under one combinator.
 */
export function filterGroup(
  combinator: "and" | "or",
  ...rules: EventFilterNode[]
): EventFilterQuery {
  return { combinator, id: `group-${combinator}`, rules, type: "group" };
}

/**
 * The calendar's address for a day with a filter, written the way the router
 * writes a search parameter that holds an object.
 */
export function filterLink(date: string, filter: unknown): string {
  return `/?layout.date=${date}&filter=${encodeURIComponent(JSON.stringify(filter))}`;
}

/**
 * A rule on a tag field by its key and value keys, such as
 * `tagRule("body", "is_any_of", ["body_mars"])`.
 */
export function tagRule(
  field: string,
  operator: string,
  tags: readonly string[],
): EventFilterRule {
  return {
    id: `rule-${field}-${operator}-${tags.join("-")}`,
    operator,
    path: [`tag:${field}`],
    type: "rule",
    value: [...tags],
  };
}
