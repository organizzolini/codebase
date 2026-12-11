import { DERIVED_FIELD_IDS } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";

import type {
  EventFilterField,
  EventFilterNode,
  EventFilterOperator,
  EventFilterQuery,
  EventFilterRule,
  EventFilterValue,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  FilterOperatorChange,
  UseFilterRulesResult,
} from "./use-filter-rules.types";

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
    canMoveRule,
    getArity,
    isRequiredRule,
    listOperators,
    listRules,
    moveRule,
    removeRule,
    setOperator,
    setValue,
  };
}

// 🔏 Private Functions

/**
 * Whether a top-level rule has a neighbor to swap places with, the date range, which stays first, not counting.
 */
function canMoveRule(
  query: EventFilterQuery,
  id: string,
  step: -1 | 1,
): boolean {
  const slots = listMovableSlots(query);
  const at = slots.findIndex((slot) => query.rules[slot]?.id === id);

  return at !== -1 && slots[at + step] !== undefined;
}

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
 * The places of the top-level nodes a rule may swap with: all but the date range.
 */
function listMovableSlots(query: EventFilterQuery): number[] {
  const slots: number[] = [];

  for (const [slot, node] of query.rules.entries()) {
    if (node.type !== "rule" || !isRequiredRule(node)) {
      slots.push(slot);
    }
  }

  return slots;
}

/**
 * The operators a field offers, whether it lists them or works them out.
 */
function listOperators(
  field: Readonly<EventFilterField>,
): EventFilterOperator[] {
  return field.operators ?? [];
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
 * The tree with a top-level rule swapped with its neighbor before or after it; unchanged when it has none.
 */
function moveRule(
  query: EventFilterQuery,
  id: string,
  step: -1 | 1,
): EventFilterQuery {
  const slots = listMovableSlots(query);
  const at = slots.findIndex((slot) => query.rules[slot]?.id === id);
  const from = slots[at];
  const to = slots[at + step];
  const rule = from === undefined ? undefined : query.rules[from];
  const neighbor = to === undefined ? undefined : query.rules[to];

  if (from === undefined || to === undefined || !rule || !neighbor) {
    return query;
  }

  const rules = [...query.rules];

  rules[from] = neighbor;
  rules[to] = rule;

  return { ...query, rules };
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
