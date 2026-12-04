import type {
  PaintContext,
  PaintStep,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-color-schemes/calendar-color-schemes.types";

// 🏷️ Types

/**
 * Colors a tag and the tags beneath it.
 */
export interface UseNodePainterResult {
  /**
   * Colors a tag, and the tags beneath it from its color, recording each.
   */
  paintNode: (context: PaintContext, step: PaintStep) => void;
  // TODO: Declare what the hook returns.
}
