import type {
  GroupSpan,
  PlacedSpan,
  Span,
  SpanLayout,
} from "../../../components/event-groups/event-group-calendar/event-group-calendar.types";
import type { EventGroupNode } from "../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What group block gives.
 */
export interface UseGroupBlockResult {
  /**
   * The spans of subgroups: each from its earliest start.
   */
  getSpansOf: (groups: readonly EventGroupNode[]) => GroupSpan[];
  /**
   * Positions a placed span in its block by percent: down.
   */
  getSpanStyle: <T extends Span>(
    placed: Readonly<PlacedSpan<T>>,
    minutes: number,
  ) => CSSProperties;
  /**
   * Lays spans out as a time grid: at their start.
   */
  placeSpans: <T extends Span>(
    items: readonly T[],
    minimumMinutes: number,
  ) => SpanLayout<T>;
}
