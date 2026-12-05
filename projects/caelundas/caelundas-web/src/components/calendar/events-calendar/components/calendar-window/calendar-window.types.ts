import type { TimelineScale } from "../../../../../hooks/use-layout-params/layout-names.types";
import type { DateSpan } from "../calendar-loader/calendar-records.types";

/**
 * Options for the layout's days: agenda length and timeline scale.
 */
export interface LayoutWindowOptions {
  agendaDays?: number | undefined;
  scale?: TimelineScale | undefined;
}

/**
 * The layout's days, and the period read around them.
 */
export interface LayoutWindows {
  read: DateSpan;
  visible: DateSpan;
}
