import type { CalendarViewName } from "../../../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type {
  EventGroupField,
  EventGroupLevel,
} from "../../../../../components/calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";

// 🏷️ Types

/**
 * Names and labels the levels of a group.
 */
export interface UseLevelLabelResult {
  /**
   * What the strip says where the first group only colors.
   */
  getGroupHint: (view: CalendarViewName) => string | undefined;
  /**
   * Whether a view has groups of rows to open and close.
   */
  hasGroupRows: (view: CalendarViewName) => boolean;
  /**
   * The name a level's chip shows: its field's label.
   */
  labelGroupLevel: (
    level: EventGroupLevel,
    fields: readonly EventGroupField[],
  ) => string;
  // TODO: Declare what the hook returns.
}
