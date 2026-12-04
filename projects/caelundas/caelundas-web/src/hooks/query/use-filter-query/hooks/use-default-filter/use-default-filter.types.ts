import type { EventFilterQuery } from "../../../../../components/calendar-query/calendar-filters/components/event-filter-model/event-filters.types";
import type { ResolvedPreset } from "../../../../../components/calendar-query/calendar-filters/components/presets/presets.types";

// 🏷️ Types

/**
 * Reads the filter a menu opens with.
 */
export interface UseDefaultFilterResult {
  /**
   * The filter of the default preset.
   */
  getDefaultFilter: (presets: readonly ResolvedPreset[]) => EventFilterQuery;
  // TODO: Declare what the hook returns.
}
