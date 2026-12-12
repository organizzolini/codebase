import type {
  GroupSpan,
  PlacedSpan,
  Span,
} from "../../../../../components/event-groups/event-group-calendar/event-group-calendar.types";
import type { EventGroupNode } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CSSProperties } from "react";

// 🏷️ Types

/**
 * What block spans gives.
 */
export interface UseBlockSpansResult {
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
}
