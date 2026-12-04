import type { LevelPainter } from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Gives each tag root a palette color.
 */
export interface UseRootPainterResult {
  /**
   * Gives each tag root a palette color, its tags near it; an event takes its first root's. Only the roots' level paints.
   */
  paintRoots: (
    fields: readonly EventGroupField[],
    offset: number,
    level: EventGroupLevel,
  ) => LevelPainter;
  // TODO: Declare what the hook returns.
}
