import type { TimelineLayout } from "../../../../../components/layouts/layout-timeline/components/timeline-lanes/calendar-timeline-lanes.types";

// 🏷️ Types

/**
 * The timeline's rows and bars, with overlapping bars moved to lanes.
 */
export interface UseLanePackingResult {
  layout: TimelineLayout;
}
