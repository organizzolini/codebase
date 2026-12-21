import type { EventFilterCombinator } from "./event-filter-combinator.entities";
import type { FilterOperator } from "./event-filter-rule.entities";

// 🏷️ Types

/** Conditions and nested groups joined under one combinator. */
export interface EventFilterGroupInput {
  combinator: EventFilterCombinator;
  groups?: EventFilterGroupInput[] | null;
  rules?: EventFilterRuleInput[] | null;
}

/** One condition of a filter before parsing. */
export interface EventFilterRuleInput {
  filterOperator: FilterOperator;
  negated?: boolean | null;
  path: string[];
  values?: null | string[];
}

/** Filter group whose groups and rules lists are normalized arrays. */
export interface NormalizedFilterGroup {
  combinator: EventFilterCombinator;
  groups: NormalizedFilterGroup[];
  rules: EventFilterRuleInput[];
}
