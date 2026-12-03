import type {
  LayoutName,
  TimelineScale,
} from "../../../../../hooks/use-layout-params/layout-names.types";
import type { Period } from "../calendar-loader/calendar-records.types";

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
  read: Period;
  visible: Period;
}

/**
 * The API query for a layout's days: anchor, layout, and options.
 */
export interface LayoutWindowSearch extends LayoutWindowOptions {
  anchor: Date;
  layout?: LayoutName | undefined;
}
