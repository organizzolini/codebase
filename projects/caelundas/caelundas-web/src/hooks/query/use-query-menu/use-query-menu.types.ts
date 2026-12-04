import type { CalendarEventRecord } from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventQueryTag } from "../../../components/calendar-events/event-query-menu/event-query-menu.types";
import type {
  DerivedPeriodId,
  EventGroupField,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Reads an event's tags and moments as the query menu offers them.
 */
export interface UseQueryMenuResult {
  /**
   * Writes a moment's period in a zone as the menu shows it.
   */
  formatPeriodValue: (
    date: Date,
    timeZone: string,
    period: DerivedPeriodId,
  ) => string;
  /**
   * How far beneath its tag root a tag sits.
   */
  getTagDepth: (tag: Readonly<EventQueryTag>) => number;
  /**
   * The tags an event carries and those above them.
   */
  listEventTags: (
    event: Readonly<CalendarEventRecord>,
    fields: readonly EventGroupField[],
  ) => EventQueryTag[];
  /**
   * Nests Element, Modality and Polarity inside Zodiac.
   */
  nestZodiacDimensions: (tags: readonly EventQueryTag[]) => EventQueryTag[];
  /**
   * The hour of day, 0 to 23.
   */
  readLocalHour: (date: Date, timeZone: string) => number;
  /**
   * The day of the week, Sunday 0.
   */
  readLocalWeekday: (date: Date, timeZone: string) => number;
  // TODO: Declare what the hook returns.
}
