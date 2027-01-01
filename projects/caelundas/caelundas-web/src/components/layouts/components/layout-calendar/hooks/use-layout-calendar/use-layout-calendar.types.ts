import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type {
  AttributeIndex,
  EventGroupField,
} from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { CalendarLayoutProperties } from "../../layout-calendar.types";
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
  onEventClick: (occurrence: EventCalendarOccurrence) => void;
}

/**
 * What the calendar layout draws from.
 */
export type UseLayoutCalendarProperties = Pick<
  CalendarLayoutProperties,
  | "anchor"
  | "compact"
  | "events"
  | "groupColors"
  | "grouping"
  | "isDivided"
  | "layout"
  | "timeZone"
> & {
  /**
   * Prebuilt attribute hierarchy for client group key derivation.
   */
  attributes?: AttributeIndex;
  /**
   * The first and last day drawn, as `YYYY-MM-DD`.
   */
  days: readonly [string, string];
  /**
   * The attribute fields and derived fields the grouping names.
   */
  fields: readonly EventGroupField[];
  /**
   * The open groups the calendar shares, and what toggles one in a place.
   */
  opening: UseLayoutCalendarClustersProperties["opening"];
};

/**
 * What the calendar layout draws its scale with.
 */
export interface UseLayoutCalendarResult {
  /**
   * The events the hours draw: each of one day, or a long one's end, or a crowd merged.
   */
  blocks: readonly CalendarEvent<CalendarEventRecord>[];
  frame: LayoutCalendarFrame;
  grid: LayoutCalendarGrid;
}
