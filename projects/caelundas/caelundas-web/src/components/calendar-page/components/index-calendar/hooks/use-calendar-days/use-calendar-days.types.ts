import type { LinkDays } from "../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/use-layout.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * What calendar days gives.
 */
export interface UseCalendarDaysResult {
  /**
   * Writes the zone's calendar day for an instant as `YYYY-MM-DD`.
   */
  formatCalendarDate: (date: Date, timeZone: string) => string;
  /**
   * The instant a `YYYY-MM-DD` day begins in a zone.
   */
  getZonedMidnight: (day: string, timeZone: string) => Date;
  /**
   * Whether a span of days, as `YYYY-MM-DD`, is one whole calendar.
   */
  isWholeMonth: (first: string, last: string) => boolean;
  /**
   * The days a layout shows by default around a day.
   */
  periodDates: (
    layout: LayoutName,
    day: string,
    scale?: TimelineScale,
  ) => readonly [string, string];
  /**
   * The dates a layout shows of a range.
   */
  snapDates: (
    layout: LayoutName,
    dates: readonly [string, string],
  ) => readonly [string, string];
  /** A link's days as a layout draws them. */
  snapLinkDays: (layout: LayoutName, days: LinkDays) => LinkDays;
}
