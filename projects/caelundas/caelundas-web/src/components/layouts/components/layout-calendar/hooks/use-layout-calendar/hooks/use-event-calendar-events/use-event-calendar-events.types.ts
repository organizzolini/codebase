import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { UseLayoutCalendarProperties } from "../../use-layout-calendar.types";
import type { CalendarEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * The events read, and the days and layout drawing them.
 */
export type UseEventCalendarEventsProperties = Pick<
  UseLayoutCalendarProperties,
  "days" | "events" | "layout" | "timeZone"
>;

/**
 * What the hours draw.
 */
export interface UseEventCalendarEventsResult {
  /**
   * Each event of one day, and the ends of each longer one.
   */
  blocks: readonly CalendarEvent<CalendarEventRecord>[];
  /**
   * The long event each start or end block stands for, by the block's id.
   */
  origins: ReadonlyMap<string, CalendarEventRecord>;
}
