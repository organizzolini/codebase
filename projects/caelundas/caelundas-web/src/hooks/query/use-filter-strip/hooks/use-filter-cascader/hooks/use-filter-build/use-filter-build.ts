import { useMemo } from "react";

import { flattenFilterRules } from "@codebase/presentation";

import {
  COMBINATOR,
  VALUE_SEPARATOR,
} from "../../../../../../../components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.constants";

import type {
  EventFilterField,
  EventFilterQuery,
  EventFilterRule,
} from "../../../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type {
  UseFilterBuildProperties,
  UseFilterBuildResult,
} from "./use-filter-build.types";

// 🧩 Hook

/**
 * Builds a filter query from the rows picked.
 */
export function useFilterBuild(
  properties: Readonly<UseFilterBuildProperties>,
): UseFilterBuildResult {
  // 🪝 Hooks
  const { listPickFields } = properties;

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The filter ticked values mean: one rule per field with picks.
     */
    const toFilterQuery = (
      ticked: readonly string[],
      fields: readonly EventFilterField[],
      query: EventFilterQuery,
    ): EventFilterQuery => {
      const pickFields = listPickFields(fields);
      const kept: EventFilterRule[] = [];
      const picked: EventFilterRule[] = [];

      for (const rule of flattenFilterRules(query)) {
        const isPicked = pickFields.some(
          (field) =>
            field.id === rule.path[0] &&
            field.defaultOperator === rule.operator,
        );

        if (!isPicked) {
          kept.push(rule);
        }
      }

      for (const field of pickFields) {
        const prefix = `${field.id}${VALUE_SEPARATOR}`;
        const values = ticked
          .filter((leaf) => leaf.startsWith(prefix))
          .map((leaf) => leaf.slice(prefix.length));

        if (values.length > 0) {
          picked.push({
            id: `${field.id}-picked`,
            operator: field.defaultOperator ?? "",
            path: [field.id],
            type: "rule",
            value: values,
          });
        }
      }

      return {
        combinator: COMBINATOR,
        id: query.id,
        rules: [...kept, ...picked],
        type: "group",
      };
    };

    return { toFilterQuery };
  }, [listPickFields]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
