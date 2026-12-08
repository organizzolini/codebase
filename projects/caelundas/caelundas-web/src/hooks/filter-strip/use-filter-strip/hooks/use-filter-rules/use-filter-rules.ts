import { DERIVED_FIELD_IDS } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";

import type {
  EventFilterField,
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
  EventFilterValue,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  FilterOperatorChange,
  UseFilterRulesResult,
} from "./use-filter-rules.types";
import type { FilterOperator } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives how a filter's rules are read and edited: listed, removed, and set to another operator or value.
 */
export function useFilterRules(): UseFilterRulesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    getArity,
    isRequiredRule,
    listOperators,
    listRules,
    removeRule,
    setOperator,
    setValue,
  };
}

// 🔏 Private Functions

/**
 * The kind of value an operator takes: none, one, a list, or a range.
 */
function getArity(field: Readonly<EventFilterField>, operator: string): string {
  return (
    listOperators(field).find((candidate) => candidate.value === operator)
      ?.arity ?? "one"
  );
}

/**
 * Whether a rule must stay: the date range.
 */
function isRequiredRule(rule: Readonly<EventFilterRule>): boolean {
  return rule.path[0] === DERIVED_FIELD_IDS.date;
}

/**
 * The operators a field offers, whether it lists them or works them out.
 */
function listOperators(field: Readonly<EventFilterField>): FilterOperator[] {
  const { operators } = field;

  return typeof operators === "function" ? operators(field) : (operators ?? []);
}

/**
 * Every rule of a tree, nested ones included.
 */
function listRules(query: EventFilterQuery): EventFilterRule[] {
  const rules: EventFilterRule[] = [];

  for (const node of query.rules) {
    if (node.type === "rule") {
      rules.push(node);
    } else {
      rules.push(...listRules(node));
    }
  }

  return rules;
}

/**
 * The tree without the rule, and the groups that leaves empty.
 */
function removeRule(query: EventFilterQuery, id: string): EventFilterQuery {
  return { ...query, rules: rewrite(query.rules, id, () => {}) };
}

/**
 * The nodes with the rule at `id` changed, or left out when `change` answers nothing; a group it empties goes too.
 */
function rewrite(
  nodes: readonly EventFilterNode[],
  id: string,
  change: (rule: EventFilterRule) => EventFilterRule | undefined,
): EventFilterNode[] {
  const rewritten: EventFilterNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of nodes) {
    if (node.type === "group") {
      const rules = rewrite(node.rules, id, change);

      if (rules.length > 0) {
        rewritten.push({ ...node, rules });
      }
    } else if (node.id === id) {
      const changed = change(node);

      if (changed !== undefined) {
        rewritten.push(changed);
      }
    } else {
      rewritten.push(node);
    }
  }

  return rewritten;
}

/**
 * The tree with a rule on another operator; its value stays only for an operator that takes the same kind.
 */
function setOperator(
  query: EventFilterQuery,
  id: string,
  change: Readonly<FilterOperatorChange>,
): EventFilterQuery {
  const { field, operator } = change;

  return {
    ...query,
    rules: rewrite(query.rules, id, (rule) => ({
      ...rule,
      operator,
      value:
        getArity(field, rule.operator) === getArity(field, operator)
          ? rule.value
          : null,
    })),
  };
}

/**
 * The tree with a rule's value replaced.
 */
function setValue(
  query: EventFilterQuery,
  id: string,
  value: EventFilterValue,
): EventFilterQuery {
  return {
    ...query,
    rules: rewrite(query.rules, id, (rule) => ({ ...rule, value })),
  };
}
