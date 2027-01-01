import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { KeyedGroupsView } from "../../../../hooks/use-layout-calendar-groups/use-layout-calendar-groups.types";
import type { DrawnPlace } from "../../../../hooks/use-place-opening/use-place-opening.types";
import type { HourDay } from "../../calendar-hour-grid.types";
import type {
  CalendarEvent,
  EventCalendarSegment,
} from "@codebase/presentation";

// 🏷️ Types

/**
 * A day's blocks, by the event each is of.
 */
export type HourSegments = ReadonlyMap<
  string,
  EventCalendarSegment<CalendarEventRecord>
>;

/**
 * The events on a day, and those running through it.
 */
export interface PlacedDay {
  present: CalendarEventRecord[];
  through: CalendarEventRecord[];
  /**
   * The Sunday and Saturday of its week.
   */
  week: readonly [string, string];
  /**
   * The events through its whole week, which a row of their own draws.
   */
  weekly: CalendarEventRecord[];
}

/**
 * What the days are built from.
 */
export interface UseHourDaysProperties {
  /**
   * The blocks the hours draw, each of one day.
   */
  blocks: readonly CalendarEvent<CalendarEventRecord>[];
  /**
   * The first and last day, as `YYYY-MM-DD`.
   */
  days: readonly [string, string];
  events: readonly CalendarEventRecord[];
  /**
   * Whether the groups divide each day into columns.
   */
  isDivided: boolean;
  /**
   * Whether the page's events are still another period's.
   */
  isStale?: boolean | undefined;
  /**
   * Whether a row of their own draws the events through a whole week.
   */
  isWeek: boolean;
  /**
   * The Sundays of the weeks still to be read.
   */
  pending: ReadonlySet<string>;
  /**
   * The days shown, whose events are loaded with the page.
   */
  period: readonly [string, string];
  timeZone: string;
  view: Readonly<KeyedGroupsView>;
}

/**
 * The days drawn, and each week's groups.
 */
export interface UseHourDaysResult {
  days: readonly HourDay[];
  /**
   * What runs through each whole week; none where no row draws it.
   */
  weeks: readonly DrawnPlace[];
}
