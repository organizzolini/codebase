import { useMemo } from "react";

import { EMPTY_EVENT_FILTER } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filter-tree.constants";
import { DEFAULT_PRESET_ID } from "../../../../../components/calendar-query/calendar-filters/components/presets/presets.constants";

import type { EventFilterQuery } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { ResolvedPreset } from "../../../../../components/calendar-query/calendar-filters/components/presets/presets.types";
import type { UseDefaultFilterResult } from "./use-default-filter.types";

// 🧩 Hook

/**
 * Reads the filter a menu opens with.
 */
export function useDefaultFilter(): UseDefaultFilterResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** The filter of the default preset, or none without one. */
    const getDefaultFilter = (
      presets: readonly ResolvedPreset[],
    ): EventFilterQuery => {
      return (
        presets.find((preset) => preset.id === DEFAULT_PRESET_ID)?.filter ??
        EMPTY_EVENT_FILTER
      );
    };

    return { getDefaultFilter };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
