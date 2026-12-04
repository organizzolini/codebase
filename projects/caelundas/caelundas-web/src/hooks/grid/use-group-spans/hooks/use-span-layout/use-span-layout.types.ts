import type {
  Span,
  SpanLayout,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.types";

// 🏷️ Types

/**
 * Lays spans out as a time grid, in lanes where they overlap.
 */
export interface UseSpanLayoutResult {
  /**
   * Lays spans out as a time grid: at their start and length, in lanes where they overlap.
   */
  placeSpans: <T extends Span>(
    items: readonly T[],
    minimumMinutes: number,
  ) => SpanLayout<T>;
  // TODO: Declare what the hook returns.
}
