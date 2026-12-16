import type { DateSpan } from "../../../../hooks/use-event-pages/hooks/use-page-readers/events-api.types";
import type { TimelineScale } from "../../../../hooks/use-layout-parameters/layout-names.types";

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
