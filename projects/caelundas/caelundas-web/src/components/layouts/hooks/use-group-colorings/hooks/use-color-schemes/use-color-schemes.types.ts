import type { LevelsGrouping } from "../../../../../calendar-frame/events-api.types";
import type { EventGroupField } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";
import type { ColorScheme } from "../../calendar-color-schemes.types";

// 🏷️ Types

/** A level that paints, with the fields it names. */
export interface LevelPaint {
  fields: readonly EventGroupField[];
  level: readonly string[];
}

/**
 * What the hook gives: the color scheme of a grouping.
 */
export interface UseColorSchemesResult {
  /**
   * Colors events by grouping: a palette color for each value.
   */
  createColorScheme: (
    grouping: LevelsGrouping,
    fields: readonly EventGroupField[],
  ) => ColorScheme;
}
