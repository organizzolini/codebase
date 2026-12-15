import { useNavigate, useSearch } from "@tanstack/react-router";
import { useState } from "react";

import { EMPTY_EVENT_FILTER } from "../../components/query-bar/components/filter-strip/components/event-filter-model/event-filter-tree.constants";
import {
  GROUP_RULE_PREFIX,
  OWNED_OPERATORS,
  TAG_FIELD_PREFIX,
} from "../../components/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { useEventFilterTree } from "../../components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree";
import { useEventQueryFilterRules } from "../use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules";

import type {
  EventFilterNode,
  EventFilterQuery,
} from "../../components/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { UseEventFilterTreeResult } from "../../components/query-bar/components/filter-strip/hooks/use-filter-strip/hooks/use-event-filter-tree/use-event-filter-tree.types";
import type { QueryParameters } from "../../components/query-bar/components/query-data/components/data-search/calendar-search.types";
import type { EventGroupLevelInput } from "../../graphql/generated/operations";
import type { UseEventQueryFilterRulesResult } from "../use-group-query/hooks/use-group-rules/hooks/use-event-query-filter-rules/use-event-query-filter-rules.types";
import type {
  UseFilterQueryOptions,
  UseFilterQueryResult,
} from "./use-filter-query.types";

// 🧩 Hook

/**
 * Reads the link's filter and writes its finished rules in place, moving group levels; rules still being built stay here.
 */
export function useFilterQuery(
  options: Readonly<UseFilterQueryOptions> = {},
): UseFilterQueryResult {
  const { effectiveFilter = EMPTY_EVENT_FILTER } = options;

  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { scopeFilter } = useEventQueryFilterRules();
  const { isSameEventFilter, omitDraftRules, readRuleValues } =
    useEventFilterTree();
  const filter = useSearch({
    from: "/",
    select: (search) => search.filter,
    structuralSharing: true,
  });
  // The tree being edited, drafts included, until the link moves elsewhere.
  const [edited, setEdited] = useState<EventFilterQuery | undefined>();
  const [seen, setSeen] = useState(filter);

  // 🏗 Setup
  if (!isSameEventFilter(filter, seen)) {
    setSeen(filter);

    if (
      edited !== undefined &&
      !isSameEventFilter(filter, omitDraftRules(edited))
    ) {
      setEdited(undefined);
    }
  }

  const value = edited ?? filter ?? effectiveFilter;

  // 💪 Handlers
  const onChange = (edit: EventFilterQuery): void => {
    const next = omitDraftRules(edit);

    setEdited(edit);

    if (isSameEventFilter(next, omitDraftRules(value))) {
      return;
    }

    void navigate({
      replace: true,
      search: (previous) => ({
        ...toFilterSearch(previous, next, {
          effectiveFilter,
          readRuleValues,
          scopeFilter,
        }),
        page: undefined,
      }),
    });
  };
  const onReset = (): void => {
    setEdited(undefined);
    void navigate({
      replace: true,
      search: (previous) => ({
        ...toFilterSearch(previous, effectiveFilter, {
          effectiveFilter,
          readRuleValues,
          scopeFilter,
        }),
        filter: undefined,
        page: undefined,
      }),
    });
  };

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    isDefault: filter === undefined,
    onChange,
    onReset,
    value,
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

/**
 * The values of every rule the Group facet owns among a filter's top-level rules, by root field.
 */
function listOwnedValues(
  filter: Readonly<EventFilterQuery>,
  tools: Readonly<{
    readRuleValues: UseEventFilterTreeResult["readRuleValues"];
    scopeFilter: UseEventQueryFilterRulesResult["scopeFilter"];
  }>,
): Map<string, string[]> {
  const owned = new Map<string, string[]>();

  for (const node of tools.scopeFilter(filter).rules) {
    const field = readOwnedField(node);

    if (field !== undefined && node.type === "rule" && !owned.has(field)) {
      owned.set(field, tools.readRuleValues(node));
    }
  }

  return owned;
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
 * The grouping after a filter change: owned levels take their rule's tags, or the whole root; unchanged otherwise.
 */
function syncGrouping(
  change: Readonly<{ next: EventFilterQuery; previous: EventFilterQuery }>,
  grouping: readonly EventGroupLevelInput[],
  tools: Readonly<{
    readRuleValues: UseEventFilterTreeResult["readRuleValues"];
    scopeFilter: UseEventQueryFilterRulesResult["scopeFilter"];
  }>,
): readonly EventGroupLevelInput[] {
  const before = listOwnedValues(change.previous, tools);

  if (before.size === 0) {
    return grouping;
  }

  const rules = { after: listOwnedValues(change.next, tools), before };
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

/**
 * The link after a filter change: the filter, and the group levels whose owned rule it edited or removed.
 */
function toFilterSearch(
  previous: Readonly<QueryParameters>,
  filter: EventFilterQuery,
  context: Readonly<{
    effectiveFilter: EventFilterQuery;
    readRuleValues: UseEventFilterTreeResult["readRuleValues"];
    scopeFilter: UseEventQueryFilterRulesResult["scopeFilter"];
  }>,
): QueryParameters {
  const { effectiveFilter, readRuleValues, scopeFilter } = context;
  const group = syncGrouping(
    { next: filter, previous: previous.filter ?? effectiveFilter },
    previous.group ?? [],
    { readRuleValues, scopeFilter },
  );

  return {
    ...previous,
    filter,
    ...(previous.group === undefined || group === previous.group
      ? {}
      : { group }),
  };
}
