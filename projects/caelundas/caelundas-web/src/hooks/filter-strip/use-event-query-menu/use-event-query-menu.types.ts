import type { EventQueryTag } from "../../../components/events/event-query-menu/event-query-menu.types";
import type {
  DerivedPeriodId,
  EventGroupField,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

// 🏷️ Types

/**
 * What event query menu gives.
 */
export interface UseEventQueryMenuResult {
  /**
   * Writes a moment's period in a zone as the menu shows.
   */
  formatPeriodValue: (
    date: Date,
    timeZone: string,
    period: DerivedPeriodId,
  ) => string;
  /**
   * How far beneath its tag root a tag sits; 0.
   */
  getTagDepth: (tag: Readonly<EventQueryTag>) => number;
  /**
   * The tags an event carries and those above them, each tag.
   */
  listEventTags: (
    event: Readonly<CalendarEventRecord>,
    fields: readonly EventGroupField[],
  ) => EventQueryTag[];
  /**
   * Nests Element, Modality, Polarity and their tags one step inside Zodiac.
   */
  nestZodiacDimensions: (tags: readonly EventQueryTag[]) => EventQueryTag[];
  /**
   * The hour of day, 0 to 23, an instant falls.
   */
  readLocalHour: (date: Date, timeZone: string) => number;
  /**
   * The day of the week, Sunday 0, an instant falls.
   */
  readLocalWeekday: (date: Date, timeZone: string) => number;
}
