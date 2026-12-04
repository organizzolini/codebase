import { useMemo } from "react";

import { SIGN_ROOT_NAME } from "../../../../../components/calendar-events/event-query-menu/event-query-menu.constants";
import { TAG_FIELD_PREFIX } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";
import {
  TAG_PARENT_VALUE,
  VALUE_SEPARATOR,
} from "../../../../../components/calendar-query/calendar-filters/components/filter-cascader/filter-cascader.constants";
import { useStripItems } from "../../../use-group-strip/hooks/use-strip-items/use-strip-items";
import { useGroupStrip } from "../../../use-group-strip/use-group-strip";
import { useFilterFields } from "../use-filter-fields/use-filter-fields";

import { useCascaderNodes } from "./hooks/use-cascader-nodes/use-cascader-nodes";
import { useFilterBuild } from "./hooks/use-filter-build/use-filter-build";
import { usePickValues } from "./hooks/use-pick-values/use-pick-values";

import type { EventFilterField } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { UseFilterCascaderResult } from "./use-filter-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🧩 Hook

/**
 * Builds the Filter cascader's items and reads its values.
 */
export function useFilterCascader(): UseFilterCascaderResult {
  // 🪝 Hooks

  const { isValue, listPickFields, toFilterValue, toRowValue } =
    usePickValues();

  const { toFilterQuery } = useFilterBuild({ listPickFields });

  const { createTagParent } = useGroupStrip();

  const { nestZodiacNodes } = useStripItems();

  const { describeTagOption } = useFilterFields();

  const { nestOptions } = useCascaderNodes({ describeTagOption, toRowValue });

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * The attributes to filter by.
     */
    const createFilterItems = (
      fields: readonly EventFilterField[],
    ): CascaderNode[] => {
      const roots: CascaderNode[] = [];
      const others: CascaderNode[] = [];

      // Loops rather than mapping callbacks keep the call stacks shallow.
      for (const field of listPickFields(fields)) {
        const nodes = nestOptions(field, field.options ?? []);

        (field.id.startsWith(TAG_FIELD_PREFIX) ? roots : others).push({
          children:
            field.label === SIGN_ROOT_NAME ? nestZodiacNodes(nodes) : nodes,
          ...(field.description === undefined
            ? {}
            : { description: field.description }),
          ...(field.icon === undefined ? {} : { icon: field.icon }),
          keywords: [field.label],
          label: field.label,
          value: `field${VALUE_SEPARATOR}${field.id}`,
        });
      }

      return roots.length === 0
        ? others
        : [{ ...createTagParent(roots), value: TAG_PARENT_VALUE }, ...others];
    };

    return { createFilterItems, isValue, toFilterQuery, toFilterValue };
  }, [
    createTagParent,
    nestZodiacNodes,
    describeTagOption,
    listPickFields,
    toRowValue,
    toFilterValue,
    isValue,
    toFilterQuery,
    nestOptions,
  ]);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
