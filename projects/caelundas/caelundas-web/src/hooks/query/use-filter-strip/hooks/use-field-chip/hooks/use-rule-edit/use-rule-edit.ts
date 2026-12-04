import { useMemo } from "react";

import type {
  EventFilterField,
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseRuleEditResult } from "./use-rule-edit.types";

// 🧩 Hook

/**
 * Lists, rewrites and moves the rules a field chip holds.
 */
export function useRuleEdit(): UseRuleEditResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * Every rule of a tree, nested ones included.
     */
    const listRules = (
      nodes: readonly EventFilterNode[],
    ): EventFilterRule[] => {
      const rules: EventFilterRule[] = [];

      for (const node of nodes) {
        if (node.type === "rule") {
          rules.push(node);
        } else {
          rules.push(...listRules(node.rules));
        }
      }

      return rules;
    };
    /**
     * The nodes with the rule at `edit.id` replaced.
     */
    const rewriteRules = (
      nodes: readonly EventFilterNode[],
      edit: Readonly<{
        dropped: ReadonlySet<string>;
        id: string;
        next: EventFilterRule;
      }>,
    ): EventFilterNode[] => {
      const rewritten: EventFilterNode[] = [];

      // A loop rather than a mapping callback keeps the call stacks shallow.
      for (const node of nodes) {
        if (node.type === "rule") {
          if (node.id === edit.id) {
            rewritten.push(edit.next);
          } else if (!edit.dropped.has(node.id)) {
            rewritten.push(node);
          }
        } else {
          const rules = rewriteRules(node.rules, edit);

          if (rules.length > 0) {
            rewritten.push({ ...node, rules });
          }
        }
      }

      return rewritten;
    };
    /**
     * Moves a rule to another field with that field's operator.
     */
    const moveRuleField = (
      query: EventFilterQuery,
      ruleId: string,
      field: Readonly<Pick<EventFilterField, "defaultOperator" | "id">>,
    ): EventFilterQuery => {
      const rules = listRules(query.rules);
      const rule = rules.find((candidate) => candidate.id === ruleId);

      if (rule === undefined || rule.path[0] === field.id) {
        return query;
      }

      const others = rules.filter(
        (candidate) =>
          candidate.id !== ruleId && candidate.path[0] === field.id,
      );
      const [moved] = others;
      const next: EventFilterRule =
        moved === undefined
          ? {
              id: rule.id,
              operator: field.defaultOperator ?? "",
              path: [field.id],
              type: "rule",
              value: null,
            }
          : { ...moved, id: rule.id };

      return {
        ...query,
        rules: rewriteRules(query.rules, {
          dropped: new Set(others.map((other) => other.id)),
          id: ruleId,
          next,
        }),
      };
    };

    return { moveRuleField };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
