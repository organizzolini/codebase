import type { TimelineLayout } from "../../use-layout-timeline-lanes.types";

// 🏷️ Types

/**
 * The timeline's rows and bars, with overlapping bars moved to lanes.
 */
export interface UseLanePackingResult {
  layout: TimelineLayout;
  // TODO: Declare what the hook returns.
}
