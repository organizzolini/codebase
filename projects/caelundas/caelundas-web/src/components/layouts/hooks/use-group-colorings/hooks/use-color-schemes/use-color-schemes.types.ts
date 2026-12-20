import type { EventGroupLevelInput } from "../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { EventGroupField } from "../../../../../query-bar/components/group-strip/hooks/use-group-query/event-groups.types";
import type { ColorScheme } from "../../calendar-color-schemes.types";

// 🏷️ Types

/**
 * What the hook gives: the color scheme of a grouping.
 */
export interface UseColorSchemesResult {
  /**
   * Colors events by grouping, tags beneath the first level from their parent's color.
   */
  createColorScheme: (
    grouping: readonly EventGroupLevelInput[],
    fields: readonly EventGroupField[],
  ) => ColorScheme;
}
