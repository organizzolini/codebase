import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { CalendarLayoutProperties } from "../../layout-calendar.types";
import type { UseCalendarGridRenderersResult } from "./hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.types";
import type { CalendarEvent, CalendarView } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the vendored calendar is handed, whatever the scale.
 */
export interface LayoutCalendarFrame {
  date: Date;
  i18n: { functions: { formatEventLabel: () => undefined } };
  interactions: { drag: false; resize: false; selectSlot: false };
  timeZone: string;
  view: CalendarView;
  views: CalendarView[];
}

/**
 * What the vendored calendar calls for the events the app places.
 */
export interface LayoutCalendarGrid extends UseCalendarGridRenderersResult {
  events: CalendarEvent<CalendarEventRecord>[];
}

/**
 * What the calendar layout draws from.
 */
export type UseLayoutCalendarProperties = Pick<
  CalendarLayoutProperties,
  "anchor" | "events" | "layout" | "timeZone"
> & {
  /**
   * The first and last day drawn, as `YYYY-MM-DD`.
   */
  days: readonly [string, string];
};

/**
 * What the calendar layout draws its scale with.
 */
export interface UseLayoutCalendarResult {
  /**
   * The events the hours draw: each of one day, or a long one's end.
   */
  blocks: readonly CalendarEvent<CalendarEventRecord>[];
  frame: LayoutCalendarFrame;
  grid: LayoutCalendarGrid;
}
