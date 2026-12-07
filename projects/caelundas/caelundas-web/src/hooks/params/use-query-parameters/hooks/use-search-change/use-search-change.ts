import { TAG_FIELD_PREFIX } from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { useEventQueryFilterRules } from "../../../../filter-strip/use-event-query-filter-rules/use-event-query-filter-rules";
import {
  GROUP_RULE_PREFIX,
  OWNED_OPERATORS,
} from "../../use-query-parameters.constants";

import { useGroupRules } from "./hooks/use-group-rules/use-group-rules";

import type {
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { QueryParameters } from "../../use-query-parameters.types";
import type { UseSearchChangeResult } from "./use-search-change.types";

// 🧩 Hook

/**
 * Gives the writers that turn a change into the link's next search.
 */
export function useSearchChange(): UseSearchChangeResult {
  // 🪝 Hooks
  const { applyGroupRules } = useGroupRules();
  const { scopeFilter } = useEventQueryFilterRules();

  /**
   * The values of every rule the Group facet owns among a filter's top-level rules, by root field.
   */
  function listOwnedValues(
    filter: Readonly<EventFilterQuery>,
  ): Map<string, string[]> {
    const owned = new Map<string, string[]>();

    for (const node of scopeFilter(filter).rules) {
      const field = readOwnedField(node);

      if (field !== undefined && node.type === "rule" && !owned.has(field)) {
        owned.set(field, readValues(node));
      }
    }

    return owned;
  }

  /**
   * The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
   */
  function syncGroupingFromFilter(
    change: Readonly<{ next: EventFilterQuery; previous: EventFilterQuery }>,
    grouping: readonly EventGroupLevelInput[],
  ): readonly EventGroupLevelInput[] {
    const before = listOwnedValues(change.previous);

    if (before.size === 0) {
      return grouping;
    }

    const rules = { after: listOwnedValues(change.next), before };
    const levels: EventGroupLevelInput[] = [];
    let changed = false;

    for (const level of grouping) {
      const synced = syncLevel(level, rules);

      changed = changed || synced !== level;
      levels.push(synced);
    }

    return changed ? levels : grouping;
  }

  /**
   * The link after a filter change: the filter, and the group levels whose owned rule it edited or removed.
   */
  function toFilterSearch(
    previous: Readonly<QueryParameters>,
    filter: EventFilterQuery,
    effectiveFilter: EventFilterQuery,
  ): QueryParameters {
    const group = syncGroupingFromFilter(
      { next: filter, previous: previous.filter ?? effectiveFilter },
      previous.group ?? [],
    );

    return {
      ...previous,
      filter,
      ...(previous.group === undefined || group === previous.group
        ? {}
        : { group }),
    };
  }

  /**
   * The link after a grouping change: the grouping, none being the default, and the filter with the rules its tags own.
   */
  function toGroupSearch(
    previous: Readonly<QueryParameters>,
    group: readonly EventGroupLevelInput[],
    context: Readonly<{
      effectiveFilter: EventFilterQuery;
      fields: readonly EventGroupField[];
    }>,
  ): QueryParameters {
    const base = previous.filter ?? context.effectiveFilter;
    const filter = applyGroupRules(base, group, context.fields);

    return {
      ...previous,
      group: group.length === 0 ? undefined : group,
      ...(filter === base ? {} : { filter }),
    };
  }

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    applyGroupRules,
    mergeSearch,
    syncGroupingFromFilter,
    toFilterSearch,
    toGroupSearch,
  };
}

// 🔏 Private Functions

/**
 * Whether two lists hold the same items in the same places.
 */
function isSameValues(
  left: readonly unknown[],
  right: readonly unknown[],
): boolean {
  if (left.length !== right.length) {
    return false;
  }

  for (const [index, item] of left.entries()) {
    if (item !== right[index]) {
      return false;
    }
  }

  return true;
}

// 🌎 Public Functions

/**
 * A navigation's search updater: the link as it was, with a change written over it.
 */
function mergeSearch(
  change: Readonly<Partial<QueryParameters>>,
): (previous: QueryParameters) => QueryParameters {
  return (previous) => ({ ...previous, ...change });
}

/**
 * The tag root a rule mirrors when the Group facet owns it: a plain `group:` union rule.
 */
function readOwnedField(node: Readonly<EventFilterNode>): string | undefined {
  return node.type === "rule" &&
    node.id.startsWith(GROUP_RULE_PREFIX) &&
    node.negated !== true &&
    OWNED_OPERATORS.has(node.operator) &&
    node.path.length === 1 &&
    node.path[0]?.startsWith(TAG_FIELD_PREFIX) === true
    ? node.path[0]
    : undefined;
}

/**
 * The values a rule holds as text, the empty ones dropped.
 */
function readValues(rule: Readonly<EventFilterRule>): string[] {
  const items = Array.isArray(rule.value) ? rule.value : [rule.value];
  const values: string[] = [];

  for (const item of items) {
    if (item !== null && item !== undefined && item !== "") {
      values.push(String(item));
    }
  }

  return values;
}

/**
 * A level moved to its owned rule's tags, or the whole root; unchanged otherwise.
 */
function syncLevel(
  level: EventGroupLevelInput,
  rules: Readonly<{
    after: ReadonlyMap<string, string[]>;
    before: ReadonlyMap<string, string[]>;
  }>,
): EventGroupLevelInput {
  const was = rules.before.get(level.field);
  const now = rules.after.get(level.field);

  if (
    level.tags === undefined ||
    was === undefined ||
    (now !== undefined && isSameValues(now, was))
  ) {
    return level;
  }

  return now === undefined || now.length === 0
    ? { field: level.field }
    : { ...level, tags: now };
}
