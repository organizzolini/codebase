import { useMemo } from "react";

import { flattenFilterRules } from "@codebase/presentation";

import { VALUE_SEPARATOR } from "../../../../../../../components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.constants";
import { SHARED_SEPARATOR } from "../../../../../../../components/calendar-query/calendar-group-strip/calendar-group-strip.constants";
import { isOfferedRow } from "../../../../../../../components/calendar-query/calendar-group-strip/components/calendar-group-strip-items/calendar-group-strip-items.utilities";
import { TAG_ALSO_UNDER } from "../../../../../../../components/calendar-query/filter-tag-editor/filter-tag-editor.constants";

import type {
  EventFilterField,
  EventFilterQuery,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UsePickValuesResult } from "./use-pick-values.types";
import type { CascaderNode, FilterOption } from "@codebase/presentation";

// 🧩 Hook

/**
 * Turns picked cascader rows into filter values.
 */
export function usePickValues(): UsePickValuesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The fields a list can filter by.
     */
    const listPickFields = (
      fields: readonly EventFilterField[],
    ): EventFilterField[] => {
      return fields.filter(
        (field) => field.type === "multiselect" && field.options !== undefined,
      );
    };
    /**
     * One row's value: the field and tag ids.
     */
    const toRowValue = (
      field: EventFilterField,
      option: FilterOption,
    ): string => {
      const shared =
        (TAG_ALSO_UNDER.safeParse(option.data).data?.alsoUnder ?? []).length >
        0;
      const path = option.keywords?.[1];

      return `${field.id}${VALUE_SEPARATOR}${option.value}${
        shared && path !== undefined ? `${SHARED_SEPARATOR}${path}` : ""
      }`;
    };
    /**
     * The rows to tick for a field's picked tags.
     */
    const toPickedValues = (
      field: EventFilterField,
      picked: readonly string[],
    ): string[] => {
      const rows = new Set<string>();
      const values: string[] = [];

      for (const option of field.options ?? []) {
        if (picked.includes(option.value)) {
          rows.add(option.value);
          values.push(toRowValue(field, option));
        }
      }

      for (const id of picked) {
        if (!rows.has(id)) {
          values.push(`${field.id}${VALUE_SEPARATOR}${id}`);
        }
      }

      return values;
    };
    /**
     * What to tick for a filter: each value its rules pick.
     */
    const toFilterValue = (
      fields: readonly EventFilterField[],
      query: EventFilterQuery,
    ): string[] => {
      const value: string[] = [];

      for (const rule of flattenFilterRules(query)) {
        const field = listPickFields(fields).find(
          (candidate) =>
            candidate.id === rule.path[0] &&
            candidate.defaultOperator === rule.operator,
        );

        if (field !== undefined && Array.isArray(rule.value)) {
          value.push(...toPickedValues(field, rule.value.map(String)));
        }
      }

      return value;
    };
    /**
     * Whether a row is a value that can be ticked.
     */
    const isValue = (node: CascaderNode): boolean => {
      return (
        !node.value.startsWith(`field${VALUE_SEPARATOR}`) && isOfferedRow(node)
      );
    };

    return { isValue, listPickFields, toFilterValue, toRowValue };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
