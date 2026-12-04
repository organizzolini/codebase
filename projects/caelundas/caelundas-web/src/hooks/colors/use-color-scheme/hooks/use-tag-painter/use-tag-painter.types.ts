import type { LevelPainter } from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Colors the tags of a level, and a derived field by value.
 */
export interface UseTagPainterResult {
  /**
   * Gives each tag a level colors a palette color, and the tags beneath it near that one.
   */
  paintTags: (
    level: EventGroupLevel,
    field: EventGroupField,
    offset: number,
  ) => LevelPainter;
  /**
   * Colors a derived field by value, reading the keys at the level's index.
   */
  paintValues: (field: EventGroupField, index: number) => LevelPainter;
  // TODO: Declare what the hook returns.
}
