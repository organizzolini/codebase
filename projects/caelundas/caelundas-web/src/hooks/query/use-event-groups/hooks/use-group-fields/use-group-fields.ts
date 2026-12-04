import { useMemo } from "react";

import { TAG_FIELD_PREFIX } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.constants";

import type {
  EventGroupField,
  EventGrouping,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseGroupFieldsResult } from "./use-group-fields.types";

// 🧩 Hook

/**
 * Reads the root grouping and a field's first level.
 */
export function useGroupFields(): UseGroupFieldsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /**
     * A field's first level: a tag root's children, or the derived value.
     */
    const toGroupLevel = (field: EventGroupField): EventGroupLevel => {
      return field.levels.length === 0
        ? { field: field.id }
        : { depth: 1, field: field.id };
    };
    /**
     * Every tag root as a level of its own, in order.
     */
    const getRootGrouping = (
      fields: readonly EventGroupField[],
    ): EventGrouping => {
      const grouping: EventGroupLevel[] = [];

      // A loop rather than a filter callback keeps the call stacks shallow.
      for (const field of fields) {
        if (field.id.startsWith(TAG_FIELD_PREFIX)) {
          grouping.push({ field: field.id });
        }
      }

      return grouping;
    };

    return { getRootGrouping, toGroupLevel };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
