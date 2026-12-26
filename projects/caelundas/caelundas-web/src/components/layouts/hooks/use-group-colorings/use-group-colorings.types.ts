import type {
  CalendarEventRecord,
  FacetFieldsFragment,
  LevelsGrouping,
} from "../../../calendar-frame/events-api.types";
import type { ColorScheme } from "./calendar-color-schemes.types";

// 🏷️ Types

/**
 * The events to color, and the grouping whose levels color them.
 */
export interface UseGroupColoringsProperties {
  /**
   * Whether events and groups are drawn in color.
   */
  colors: boolean;
  events: readonly CalendarEventRecord[];
  /**
   * The attribute fields the data has, which name the groups.
   */
  facets: readonly FacetFieldsFragment[];
  grouping: LevelsGrouping;
}

/**
 * The colored events, their scheme, and the colors of its groups.
 */
export interface UseGroupColoringsResult {
  /**
   * Colors an event by the scheme; none when colors are off.
   */
  colorOf: ((event: CalendarEventRecord) => null | string) | undefined;
  events: CalendarEventRecord[];
  /**
   * The legend's color by attribute key; none when colors are off.
   */
  groupColors: ReadonlyMap<string, string> | undefined;
  scheme: ColorScheme;
}
