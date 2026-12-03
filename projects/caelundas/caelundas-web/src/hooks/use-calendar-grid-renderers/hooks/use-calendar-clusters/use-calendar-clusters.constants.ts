import type { LayoutName } from "../../../../components/calendar-display/events-calendar/components/layout-names/layout-names.types";

// ♟️ Constants

/**
 * Views whose busy days merge; the month has its own list.
 */
export const CLUSTERED_VIEWS: ReadonlySet<LayoutName> = new Set([
  "day",
  "week",
]);

/**
 * Gap and minimum count per view for merging.
 */
export const CLUSTER_TUNING = {
  day: { gapMinutes: 10, minimum: 4 },
  week: { gapMinutes: 15, minimum: 2 },
} as const;
