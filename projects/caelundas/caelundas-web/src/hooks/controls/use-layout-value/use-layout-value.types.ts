import type {
  CalendarViewName,
  TimelineScale,
} from "../../../components/calendar-display/events-calendar/components/calendar-views/calendar-views.types";
import type { UseCalendarDisplayResult } from "../../calendar/use-calendar-display/use-calendar-display.types";

// 🏷️ Types

/**
 * What the Layout menu ticks and opens, and how a pick is written to the link.
 */
export interface UseLayoutValueResult {
  /**
   * Writes a layout choice to the link: a view sets the view, and a scale sets the timeline's, showing the timeline first.
   */
  applyLayoutLeaf: (
    leaf: string,
    context: Readonly<{
      handlers: UseCalendarDisplayResult["handlers"];
      view: CalendarViewName;
    }>,
  ) => void;
  /**
   * The branches that stay open whatever is closed: the timeline while it is the layout.
   */
  toForcedBranches: (view: CalendarViewName) => string[];
  /**
   * What to tick in the list: the layout shown, and the timeline's scale while it is.
   */
  toLayoutValue: (view: CalendarViewName, scale: TimelineScale) => string[];
  /**
   * The branches open: the ones the user opened, and the forced ones.
   */
  toOpenBranches: (
    opened: readonly string[],
    view: CalendarViewName,
  ) => string[];
  // TODO: Declare what the hook returns.
}
