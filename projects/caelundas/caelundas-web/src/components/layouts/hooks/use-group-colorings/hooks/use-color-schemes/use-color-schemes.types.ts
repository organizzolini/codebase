import type { EventGrouping } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { ColorScheme } from "../../calendar-color-schemes.types";

// 🏷️ Types

/** A level that paints, with its field. */
export interface LevelPaint {
  field: EventGroupField | undefined;
  level: readonly string[];
}

/**
 * What the hook gives: the color scheme of a grouping.
 */
export interface UseColorSchemesResult {
  /**
   * Colors events by grouping, tags beneath the first level from their parent's color.
   */
  createColorScheme: (
    grouping: EventGrouping,
    fields: readonly EventGroupField[],
  ) => ColorScheme;
}
