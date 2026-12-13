import type { ColorScheme } from "../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";
import type { CalendarEventRecord } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";

// 🏷️ Types

/**
 * The events to color, and the grouping whose levels color them.
 */
export interface UseCalendarColoringsProperties {
  /**
   * Whether events and groups are drawn in color.
   */
  colors: boolean;
  events: readonly CalendarEventRecord[];
  /**
   * The tag roots the data has, which name the groups.
   */
  facets: readonly FacetFieldsFragment[];
  grouping: readonly EventGroupLevelInput[];
}

/**
 * The colored events, their scheme, and the colors of its groups.
 */
export interface UseCalendarColoringsResult {
  /**
   * Colors an event by the scheme; none when colors are off.
   */
  colorOf: ((event: CalendarEventRecord) => null | string) | undefined;
  events: CalendarEventRecord[];
  /**
   * The legend's color by tag key; none when colors are off.
   */
  groupColors: ReadonlyMap<string, string> | undefined;
  scheme: ColorScheme;
}
