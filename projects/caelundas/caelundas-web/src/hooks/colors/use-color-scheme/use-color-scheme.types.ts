import type { ColorScheme } from "../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type {
  CalendarEventRecord,
  EventFacet,
} from "../../../components/calendar-display/events-calendar/components/calendar-loader/calendar-records.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * The events drawn in their group's color.
 */
export interface PaintedEvents {
  events: CalendarEventRecord[];
  /**
   * The colors of the groups by tag key; none when colors are off.
   */
  groupColors: ReadonlyMap<string, string> | undefined;
}

/**
 * Whether to color, and by which grouping of which tag roots.
 */
export interface PaintOptions {
  colors: boolean;
  facets: readonly EventFacet[];
  grouping: readonly EventGroupLevel[];
}

/**
 * Colors events by grouping.
 */
export interface UseColorSchemeResult {
  /**
   * Colors events by grouping: first-level tags take palette colors, deeper tags derive from them.
   */
  createColorScheme: (
    grouping: readonly EventGroupLevel[],
    fields: readonly EventGroupField[],
  ) => ColorScheme;
  /**
   * Draws events in their group's color, and gives the groups those colors; none when colors are off.
   */
  paintEvents: (
    events: readonly CalendarEventRecord[],
    options: PaintOptions,
  ) => PaintedEvents;
  // TODO: Declare what the hook returns.
}
