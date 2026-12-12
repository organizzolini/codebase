import type { TimelineScale } from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { DateSpan } from "../data-loader/calendar-records.types";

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
