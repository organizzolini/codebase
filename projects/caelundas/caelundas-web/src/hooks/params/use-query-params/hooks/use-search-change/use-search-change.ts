import { scopeFilter } from "../../../../../components/events/event-query-menu/components/event-query-content/components/event-query-filter/event-query-filter-rules.utilities";
import {
  TAG_FIELD_PREFIX,
  TAG_OPERATORS,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { ALL_TAGS_FIELD } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.constants";
import {
  GROUP_RULE_PREFIX,
  OWNED_OPERATORS,
} from "../../use-query-params.constants";

import type {
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
  EventGroupLevel,
} from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { QueryParameters } from "../../use-query-params.types";
import type { UseSearchChangeResult } from "./use-search-change.types";

// 🧩 Hook

/**
 * Gives the writers that turn a change into the link's next search.
 */
export function useSearchChange(): UseSearchChangeResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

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
 * The filter with a rule per Group-picked tag root: updated, dropped or added; unchanged when nothing changes.
 */
function applyGroupRules(
  filter: Readonly<EventFilterQuery>,
  grouping: EventGrouping,
  fields: readonly EventGroupField[],
): EventFilterQuery {
  const state = {
    placed: new Set<string>(),
    taken: new Set<string>(),
    wanted: listGroupPicks(grouping, fields),
  };
  const scoped = scopeFilter(filter);
  const rules = rewriteNodes(scoped.rules, state);

  for (const [field, tags] of state.wanted) {
    if (!state.placed.has(field)) {
      rules.push({
        id: createOwnedId(state.taken, field),
        operator: TAG_OPERATORS.hasAnyOf,
        path: [field],
        type: "rule",
        value: tags,
      });
    }
  }

  return isSameValues(rules, scoped.rules) ? filter : { ...scoped, rules };
}

/**
 * A rule id no top-level node holds yet.
 */
function createOwnedId(taken: ReadonlySet<string>, field: string): string {
  let id = `${GROUP_RULE_PREFIX}${field}`;

  while (taken.has(id)) {
    id = `${id}-again`;
  }

  return id;
}

/**
 * Whether a level picks tags of one tag root the data has.
 */
function isPickingLevel(
  level: Readonly<EventGroupLevel>,
  known: ReadonlySet<string>,
): boolean {
  return (
    (level.tags?.length ?? 0) > 0 &&
    level.field !== ALL_TAGS_FIELD &&
    known.has(level.field)
  );
}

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

/**
 * The tags each tag root's Group level picks, by root field; no level that picks none or spans every root.
 */
function listGroupPicks(
  grouping: EventGrouping,
  fields: readonly EventGroupField[],
): Map<string, string[]> {
  const known = new Set<string>();
  const picks = new Map<string, string[]>();

  // Loops rather than callbacks keep the call stacks shallow.
  for (const field of fields) {
    if (field.id.startsWith(TAG_FIELD_PREFIX)) {
      known.add(field.id);
    }
  }

  for (const level of grouping) {
    if (isPickingLevel(level, known)) {
      const held = picks.get(level.field) ?? [];

      picks.set(level.field, [...new Set([...held, ...(level.tags ?? [])])]);
    }
  }

  return picks;
}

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
 * Keeps an owned rule only while a level picks its tags, taking the level's; every other node stays.
 */
function rewriteNodes(
  nodes: readonly EventFilterNode[],
  state: Readonly<{
    placed: Set<string>;
    taken: Set<string>;
    wanted: ReadonlyMap<string, string[]>;
  }>,
): EventFilterNode[] {
  const rules: EventFilterNode[] = [];

  for (const node of nodes) {
    const field = readOwnedField(node);
    const tags = field === undefined ? undefined : state.wanted.get(field);

    state.taken.add(node.id);

    if (field === undefined) {
      rules.push(node);
    } else if (
      tags !== undefined &&
      !state.placed.has(field) &&
      node.type === "rule"
    ) {
      state.placed.add(field);
      rules.push(
        isSameValues(readValues(node), tags)
          ? node
          : { ...node, operator: TAG_OPERATORS.hasAnyOf, value: tags },
      );
    }
  }

  return rules;
}

/**
 * The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
 */
function syncGroupingFromFilter(
  change: Readonly<{ next: EventFilterQuery; previous: EventFilterQuery }>,
  grouping: EventGrouping,
): EventGrouping {
  const before = listOwnedValues(change.previous);

  if (before.size === 0) {
    return grouping;
  }

  const rules = { after: listOwnedValues(change.next), before };
  const levels: EventGroupLevel[] = [];
  let changed = false;

  for (const level of grouping) {
    const synced = syncLevel(level, rules);

    changed = changed || synced !== level;
    levels.push(synced);
  }

  return changed ? levels : grouping;
}

/**
 * A level moved to its owned rule's tags, or the whole root; unchanged otherwise.
 */
function syncLevel(
  level: EventGroupLevel,
  rules: Readonly<{
    after: ReadonlyMap<string, string[]>;
    before: ReadonlyMap<string, string[]>;
  }>,
): EventGroupLevel {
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
  group: EventGrouping,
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
