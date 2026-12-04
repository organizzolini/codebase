import { useMemo } from "react";

import { ALL_TAGS_FIELD } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-group-fields.constants";

import type { EventGrouping } from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { UseDefaultGroupingResult } from "./use-default-grouping.types";

// 🧩 Hook

/**
 * Tells whether a grouping is the default one.
 */
export function useDefaultGrouping(): UseDefaultGroupingResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Whether every tag root is grouped at its first level. */
    const isDefaultGrouping = (grouping: EventGrouping): boolean => {
      const [first] = grouping;

      return first?.field === ALL_TAGS_FIELD && first.depth === undefined;
    };

    return { isDefaultGrouping };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
