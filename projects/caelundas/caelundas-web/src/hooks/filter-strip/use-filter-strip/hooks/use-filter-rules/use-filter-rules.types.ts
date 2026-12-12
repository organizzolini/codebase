// 🏷️ Types

import type {
  EventFilterField,
  EventFilterOperator,
  EventFilterQuery,
  EventFilterRule,
  EventFilterValue,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";

/**
 * The operator a rule takes on, and the field that offers it.
 */
export interface FilterOperatorChange {
  field: EventFilterField;
  operator: string;
}

/**
 * How a filter's rules are read and edited.
 */
export interface UseFilterRulesResult {
  /**
   * Whether a top-level rule has a neighbor to swap places with, the date range not counting.
   */
  canMoveRule: (query: EventFilterQuery, id: string, step: -1 | 1) => boolean;
  /**
   * The kind of value an operator takes: none, one, a list, or a range.
   */
  getArity: (field: Readonly<EventFilterField>, operator: string) => string;
  /**
   * Whether a rule must stay: the date range, which every view reads.
   */
  isRequiredRule: (rule: Readonly<EventFilterRule>) => boolean;
  /**
   * The operators a field offers.
   */
  listOperators: (field: Readonly<EventFilterField>) => EventFilterOperator[];
  /**
   * Every rule of a tree, nested ones included, in order.
   */
  listRules: (query: EventFilterQuery) => EventFilterRule[];
  /**
   * The tree with a top-level rule swapped with its neighbor before or after it.
   */
  moveRule: (
    query: EventFilterQuery,
    id: string,
    step: -1 | 1,
  ) => EventFilterQuery;
  /**
   * The tree without a rule, and the groups it empties.
   */
  removeRule: (query: EventFilterQuery, id: string) => EventFilterQuery;
  /**
   * The tree with a rule on another operator, its value kept when the operator takes the same kind.
   */
  setOperator: (
    query: EventFilterQuery,
    id: string,
    change: Readonly<FilterOperatorChange>,
  ) => EventFilterQuery;
  /**
   * The tree with a rule's value replaced.
   */
  setValue: (
    query: EventFilterQuery,
    id: string,
    value: EventFilterValue,
  ) => EventFilterQuery;
}
