import { useCallback } from "react";

import { TAG_PARENT_VALUE } from "../../../components/controls/query-cascader/components/filter-cascader/filter-cascader.constants";
import { TAG_FIELD_PREFIX } from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.constants";
import { useGroupLevels } from "../../group-strip/use-group-strip/hooks/use-group-levels/use-group-levels";

import type {
  EventFilterField,
  EventFilterNode,
  EventFilterQuery,
  EventFilterRule,
} from "../../../components/querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { UseFilterFieldChipResult } from "./use-filter-field-chip.types";
import type { CascaderNode, FilterOperator } from "@codebase/presentation";

// 🧩 Hook

/**
 * Gives a filter chip what it needs to switch its rule to another field: the fields it offers, its operator, and the moved query.
 */
export function useFilterFieldChip(): UseFilterFieldChipResult {
  // 🪝 Hooks
  const { createTagParent } = useGroupLevels();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * The fields a chip can switch to, tag roots under one row.
   */
  const createFieldItems = useCallback(
    (fields: readonly EventFilterField[]): CascaderNode[] => {
      const roots: CascaderNode[] = [];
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

        (field.id.startsWith(TAG_FIELD_PREFIX) ? roots : others).push(node);
      }

      return roots.length === 0
        ? others
        : [{ ...createTagParent(roots), value: TAG_PARENT_VALUE }, ...others];
    },
    [createTagParent],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { createFieldItems, findRuleOperator, moveRuleField };
}

// 🔏 Private Functions

/**
 * The operator a rule holds, among those its field offers; none for a field the schema lacks.
 */
function findRuleOperator(
  resolve: (field: EventFilterField) => FilterOperator[],
  field: EventFilterField | undefined,
  rule: Readonly<Pick<EventFilterRule, "operator">>,
): FilterOperator | undefined {
  return field === undefined
    ? undefined
    : resolve(field).find((candidate) => candidate.value === rule.operator);
}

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
