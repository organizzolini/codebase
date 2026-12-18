import type { CalendarEventRecord } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type {
  EventGroupField,
  TagTree,
} from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type {
  CalendarLayoutProperties,
  LayoutCalendarGeometry,
} from "../../layout-calendar.types";
import type { UseCalendarGridRenderersResult } from "./hooks/use-calendar-grid-renderers/use-calendar-grid-renderers.types";
import type { UseLayoutCalendarClustersProperties } from "./hooks/use-layout-calendar-clusters/use-layout-calendar-clusters.types";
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
 * The hour grid's events, and the functions that draw them.
 */
export interface LayoutCalendarGrid extends UseCalendarGridRenderersResult {
  events: CalendarEvent<CalendarEventRecord>[];
  onEventClick: (occurrence: EventCalendarOccurrence) => void;
}

/**
 * What the calendar layout draws from.
 */
export type UseLayoutCalendarProperties = Pick<
  CalendarLayoutProperties,
  | "allDayMode"
  | "anchor"
  | "compact"
  | "events"
  | "groupColors"
  | "grouping"
  | "layout"
  | "onAllDayModeChange"
  | "onOpenDay"
  | "timeZone"
> & {
  /**
   * The tag roots and derived fields the grouping names.
   */
  fields: readonly EventGroupField[];
  /**
   * The open groups the calendar shares, and what toggles one in a place.
   */
  opening: UseLayoutCalendarClustersProperties["opening"];
  /**
   * Prebuilt tag hierarchy for client group key derivation.
   */
  tags?: TagTree;
};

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
}
