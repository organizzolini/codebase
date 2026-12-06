import type { ColorScheme } from "../../../components/calendar/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * What the hook gives: the color scheme of a grouping.
 */
export interface UseCalendarColorSchemesResult {
  /**
   * Colors events by grouping, tags beneath the first level from their parent's color.
   */
  createColorScheme: (
    grouping: readonly EventGroupLevel[],
    fields: readonly EventGroupField[],
  ) => ColorScheme;
}
