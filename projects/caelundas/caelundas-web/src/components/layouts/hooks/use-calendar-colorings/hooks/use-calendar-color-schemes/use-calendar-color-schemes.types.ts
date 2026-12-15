import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { EventGroupField } from "../../../../../query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { ColorScheme } from "../../../../../query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";

// 🏷️ Types

/**
 * What the hook gives: the color scheme of a grouping.
 */
export interface UseCalendarColorSchemesResult {
  /**
   * Colors events by grouping, tags beneath the first level from their parent's color.
   */
  createColorScheme: (
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ) => ColorScheme;
}
