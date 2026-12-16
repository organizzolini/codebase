import type {
  PaintContext,
  PaintStep,
} from "../../../../../components/querying/query-bar/components/query-data/components/data-color-schemes/calendar-color-schemes.types";

// 🏷️ Types

/**
 * What the node painter gives.
 */
export interface UsePaintNodeResult {
  /**
   * Colors a tag, and the tags beneath it from its color, recording each.
   */
  paintNode: (context: PaintContext, first: PaintStep) => void;
}
