import type { LayoutCalendarProperties } from "../../../components/layouts/layout-calendar/layout-calendar";
import type { LayoutCalendarGeometry } from "../../../components/layouts/layout-calendar/layout-calendar.types";
import type { CellGroupOrdering } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { UseCalendarGridRenderersResult } from "./hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.types";
import type {
  CalendarEvent,
  CalendarView,
  EventCalendarOccurrence,
} from "@codebase/presentation";

// 🏷️ Types

/**
 * What the vendored calendar is handed, whatever the scale.
 */
export interface LayoutCalendarFrame {
  classNames: Record<string, string>;
  date: Date;
  i18n: { functions: { formatEventLabel: () => undefined } };
  interactions: { drag: false; resize: false; selectSlot: false };
  scrollMode: LayoutCalendarGeometry["scrollMode"];
  timeZone: string;
  view: CalendarView;
  views: CalendarView[];
}

/**
 * What the hour grid is handed: the events and the functions that draw them.
 */
export interface LayoutCalendarGrid extends UseCalendarGridRenderersResult {
  events: CalendarEvent<CalendarEventRecord>[];
  onEventClick: (occurrence: EventCalendarOccurrence) => void;
}

/**
 * What the calendar layout draws from.
 */
export type UseLayoutCalendarProperties = Pick<
  LayoutCalendarProperties,
  | "allDayMode"
  | "anchor"
  | "compact"
  | "events"
  | "facets"
  | "groupColors"
  | "grouping"
  | "layout"
  | "onAllDayModeChange"
  | "onOpenDay"
  | "sort"
  | "timeZone"
>;

/**
 * What the calendar layout draws its scale with.
 */
export interface UseLayoutCalendarResult {
  /**
   * The class names of the calendar's content, which scrolls on a phone's week.
   */
  contentClassName: string | undefined;
  frame: LayoutCalendarFrame;
  grid: LayoutCalendarGrid;
  /**
   * How the groups of a cell are ordered.
   */
  groupSort: CellGroupOrdering;
}
