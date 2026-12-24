import type { DateSpan } from "../../../../../calendar-frame/events-api.types";
import type { TimelineScale } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * The layout's days, and the period read around them.
 */
export interface LayoutDays {
  read: DateSpan;
  visible: DateSpan;
}

/**
 * The range's last day and the timeline's scale.
 */
export interface LayoutDaysOptions {
  lastDay?: string | undefined;
  scale?: TimelineScale | undefined;
}
