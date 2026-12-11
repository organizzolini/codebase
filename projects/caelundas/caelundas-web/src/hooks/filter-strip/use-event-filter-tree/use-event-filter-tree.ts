import { toEventFilterInput } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-input.utilities";
import { normalizeEventFilter } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.utilities";

import type {
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { UseEventFilterTreeResult } from "./use-event-filter-tree.types";

// 🧩 Hook

/**
 * Gives how a filter tree is read: its active rules counted, two trees compared, and its drafts left out.
 */
export function useEventFilterTree(): UseEventFilterTreeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    countActiveEventFilterRules,
    isSameEventFilter,
    omitDraftRules,
    readRuleValues,
  };
}

// 🔏 Private Functions

/**
 * Counts the rules in a tree that are finished, which are the ones the
 * query applies, however deeply they are nested.
 */
function countActiveEventFilterRules(node: EventFilterNode): number {
  if (node.type === "rule") {
    return toEventFilterInput(node) === null ? 0 : 1;
  }

  let count = 0;

  for (const child of node.rules) {
    count += countActiveEventFilterRules(child);
  }

  return count;
}

/**
 * Whether two filter trees hold the same content in any key order: a link
 * is parsed into new objects on every navigation.
 */
function isSameEventFilter(
  left: EventFilterQuery | undefined,
  right: EventFilterQuery | undefined,
): boolean {
  return (
    JSON.stringify(left && normalizeEventFilter(left)) ===
    JSON.stringify(right && normalizeEventFilter(right))
  );
}

/**
 * The tree with every unfinished rule left out, and every group they empty; the root stays, empty or not.
 */
function omitDraftRules(group: EventFilterQuery): EventFilterQuery {
  return { ...group, rules: omitDrafts(group.rules) };
}

/**
 * The nodes that apply: finished rules, and groups that still hold one.
 */
function omitDrafts(nodes: readonly EventFilterNode[]): EventFilterNode[] {
  const kept: EventFilterNode[] = [];

  // A loop rather than a mapping callback keeps the call stacks shallow.
  for (const node of nodes) {
    if (node.type === "rule") {
      if (toEventFilterInput(node) !== null) {
        kept.push(node);
      }
    } else {
      const rules = omitDrafts(node.rules);

      if (rules.length > 0) {
        kept.push({ ...node, rules });
      }
    }
  }

  return kept;
}

/**
 * The values a rule holds as text, the empty ones dropped.
 */
function readRuleValues(rule: Readonly<EventFilterRule>): string[] {
  const items = Array.isArray(rule.value) ? rule.value : [rule.value];
  const values: string[] = [];

  for (const item of items) {
    if (item !== null && item !== undefined && item !== "") {
      values.push(String(item));
    }
  }

  return values;
}
