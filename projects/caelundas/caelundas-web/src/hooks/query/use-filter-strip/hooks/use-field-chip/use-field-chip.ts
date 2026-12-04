import { useMemo } from "react";

import { TAG_FIELD_PREFIX } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import { TAG_PARENT_VALUE } from "../../../../../components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.constants";
import { useGroupStrip } from "../../../use-group-strip/use-group-strip";

import { useRuleEdit } from "./hooks/use-rule-edit/use-rule-edit";

import type {
  EventFilterField,
  EventFilterRule,
} from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseFieldChipResult } from "./use-field-chip.types";
import type { CascaderNode, FilterOperator } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds a field chip's items and moves its rule.
 */
export function useFieldChip(): UseFieldChipResult {
  // 🪝 Hooks

  const { moveRuleField } = useRuleEdit();

  const { createTagParent } = useGroupStrip();

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The operator a rule holds, among those its field offers.
     */
    const findRuleOperator = (
      resolve: (field: EventFilterField) => FilterOperator[],
      field: EventFilterField | undefined,
      rule: Readonly<Pick<EventFilterRule, "operator">>,
    ): FilterOperator | undefined => {
      return field === undefined
        ? undefined
        : resolve(field).find((candidate) => candidate.value === rule.operator);
    };
    /**
     * The fields a chip can switch to.
     */
    const createFieldItems = (
      fields: readonly EventFilterField[],
    ): CascaderNode[] => {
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
    };

    return { createFieldItems, findRuleOperator, moveRuleField };
  }, [createTagParent, moveRuleField]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
