import { useCallback } from "react";

import { useGroupStripItems } from "../../../../../../../../hooks/use-group-strip-items/use-group-strip-items";
import { TAG_FIELD_PREFIX } from "../../../../../use-filter-query/event-filters.constants";

import type {
  EventFilterField,
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../use-filter-query/event-filters.types";
import type { UseFilterFieldFacetResult } from "./use-filter-field-facet.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives a filter facet what it needs to switch its rule to another field: the fields it offers and the moved query.
 */
export function useFilterFieldFacet(): UseFilterFieldFacetResult {
  // 🪝 Hooks
  const { nestBySection } = useGroupStripItems();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The fields a facet can switch to, tag fields under their headings.
   */
  const createFieldItems = useCallback(
    (fields: readonly EventFilterField[]): CascaderNode[] => {
      const tagged: {
        node: CascaderNode;
        section: null | string | undefined;
      }[] = [];
      const others: CascaderNode[] = [];

      for (const field of fields) {
        const node: CascaderNode = {
          ...(field.description === undefined
            ? {}
            : { description: field.description }),
          ...(field.icon === undefined ? {} : { icon: field.icon }),
          keywords: [field.label],
          label: field.label,
          value: field.id,
        };

        if (field.id.startsWith(TAG_FIELD_PREFIX)) {
          tagged.push({ node, section: field.section });
        } else {
          others.push(node);
        }
      }

      return [...nestBySection(tagged, "heading:"), ...others];
    },
    [nestBySection],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createFieldItems, moveRuleField };
}

// 🔏 Private Functions

/**
 * Every rule of a tree, nested ones included.
 */
function listRules(nodes: readonly EventFilterNode[]): EventFilterRule[] {
  const rules: EventFilterRule[] = [];

  for (const node of nodes) {
    if (node.type === "rule") {
      rules.push(node);
    } else {
      rules.push(...listRules(node.rules));
    }
  }

  return rules;
}

/**
 * Moves a rule to another field with that field's operator and no values; no field is filtered twice.
 */
function moveRuleField(
  query: EventFilterQuery,
  ruleId: string,
  field: Readonly<Pick<EventFilterField, "defaultOperator" | "id">>,
): EventFilterQuery {
  const rules = listRules(query.rules);
  const rule = rules.find((candidate) => candidate.id === ruleId);

  if (rule === undefined || rule.path[0] === field.id) {
    return query;
  }

  const others = rules.filter(
    (candidate) => candidate.id !== ruleId && candidate.path[0] === field.id,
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
}

/**
 * The nodes with the rule at `edit.id` replaced and the dropped rules left out, groups they empty too.
 */
function rewriteRules(
  nodes: readonly EventFilterNode[],
  edit: Readonly<{
    dropped: ReadonlySet<string>;
    id: string;
    next: EventFilterRule;
  }>,
): EventFilterNode[] {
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
}
