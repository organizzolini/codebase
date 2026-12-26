import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  DerivedPeriodId,
  EventGroupField,
} from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { EventQueryAttribute } from "../../event-menu.types";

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
   * The attributes an event carries and those above them, each attribute.
   */
  listEventAttributes: (
    event: Readonly<CalendarEventRecord>,
    fields: readonly EventGroupField[],
  ) => EventQueryAttribute[];
  /**
   * The hour of day, 0 to 23, an instant falls.
   */
  readLocalHour: (date: Date, timeZone: string) => number;
  /**
   * The day of the week, Sunday 0, an instant falls.
   */
  readLocalWeekday: (date: Date, timeZone: string) => number;
}
