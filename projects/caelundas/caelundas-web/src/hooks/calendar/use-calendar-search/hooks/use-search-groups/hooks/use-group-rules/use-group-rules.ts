import { useMemo } from "react";

import { TAG_OPERATORS } from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { GROUP_RULE_PREFIX } from "../../../../use-calendar-search.constants";

import type {
  EventFilterNode,
  EventFilterQuery,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  EventGroupField,
  EventGrouping,
} from "../../../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type {
  UseGroupRulesDependencies,
  UseGroupRulesResult,
} from "./use-group-rules.types";

// 🧩 Hook

/**
 * Holds rewriteNodes, createOwnedId, applyGroupRules.
 */
export function useGroupRules(
  dependencies: Readonly<UseGroupRulesDependencies>,
): UseGroupRulesResult {
  // 🪝 Hooks
  const {
    isSameValues,
    listGroupPicks,
    readOwnedField,
    readValues,
    scopeFilter,
  } = dependencies;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Keeps an owned rule only while a level picks its tags. */
    const rewriteNodes = (
      nodes: readonly EventFilterNode[],
      state: Readonly<{
        placed: Set<string>;
        taken: Set<string>;
        wanted: ReadonlyMap<string, string[]>;
      }>,
    ): EventFilterNode[] => {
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
              : { ...node, value: tags },
          );
        }
      }

      return rules;
    };
    /**
     * A rule id no top-level node holds yet.
     */
    const createOwnedId = (
      taken: ReadonlySet<string>,
      field: string,
    ): string => {
      let id = `${GROUP_RULE_PREFIX}${field}`;

      while (taken.has(id)) {
        id = `${id}-again`;
      }

      return id;
    };
    /**
     * The filter with a rule per Group-picked tag root.
     */
    const applyGroupRules = (
      filter: Readonly<EventFilterQuery>,
      grouping: EventGrouping,
      fields: readonly EventGroupField[],
    ): EventFilterQuery => {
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
            operator: TAG_OPERATORS.isAnyOf,
            path: [field],
            type: "rule",
            value: tags,
          });
        }
      }

      return isSameValues(rules, scoped.rules) ? filter : { ...scoped, rules };
    };

    return { applyGroupRules };
  }, [readOwnedField, isSameValues, readValues, listGroupPicks, scopeFilter]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
