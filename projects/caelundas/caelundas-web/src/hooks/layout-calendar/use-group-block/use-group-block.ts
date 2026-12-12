import { useCallback } from "react";

import { MINUTE_MILLISECONDS } from "../../../components/events/event-group-calendar/event-group-calendar.constants";

import { useBlockSpans } from "./hooks/use-block-spans/use-block-spans";

import type {
  LaneState,
  PlacedSpan,
  Span,
  SpanLayout,
} from "../../../components/events/event-group-calendar/event-group-calendar.types";
import type { UseGroupBlockResult } from "./use-group-block.types";

// 🧩 Hook

/**
 * Gives the group block functions.
 */
export function useGroupBlock(): UseGroupBlockResult {
  // 🪝 Hooks
  const { getSpansOf, getSpanStyle } = useBlockSpans();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Tells each span of the cluster how many lanes it shares, and starts a new cluster.
   */
  const closeCluster = useCallback(
    <T extends Span>(state: LaneState<T>): void => {
      for (const span of state.cluster) {
        span.lanes = state.laneEnds.length;
      }

      state.cluster = [];
      state.clusterEnd = Number.NEGATIVE_INFINITY;
      state.laneEnds = [];
    },
    [],
  );

  /**
   * Puts a span in the first lane that is free at its start.
   */
  const placeInLane = useCallback(
    <T extends Span>(
      state: LaneState<T>,
      item: T,
      context: Readonly<{ minimumMinutes: number; origin: number }>,
    ): PlacedSpan<T> => {
      const start = item.start.getTime();
      const end = Math.max(
        item.end.getTime(),
        start + context.minimumMinutes * MINUTE_MILLISECONDS,
      );

      // A loop rather than a callback keeps the call stack shallow.
      let lane = 0;

      while (
        lane < state.laneEnds.length &&
        (state.laneEnds[lane] ?? 0) > start
      ) {
        lane += 1;
      }

      const span: PlacedSpan<T> = {
        height: (end - start) / MINUTE_MILLISECONDS,
        item,
        lane,
        lanes: 1,
        top: (start - context.origin) / MINUTE_MILLISECONDS,
      };

      state.laneEnds[lane] = end;
      state.clusterEnd = Math.max(state.clusterEnd, end);
      state.cluster.push(span);

      return span;
    },
    [],
  );

  /**
   * The spans in order of start, those that start together as they came; a loop, as a comparator would add a frame.
   */
  const sortSpans = useCallback(<T extends Span>(items: readonly T[]): T[] => {
    const sorted: T[] = [];

    for (const item of items) {
      let at = sorted.length;

      while (at > 0 && (sorted[at - 1]?.start ?? item.start) > item.start) {
        at -= 1;
      }

      sorted.splice(at, 0, item);
    }

    return sorted;
  }, []);

  /**
   * Lays spans out as a time grid: at their start and length, in lanes where they overlap.
   */
  const placeSpans = useCallback(
    <T extends Span>(
      items: readonly T[],
      minimumMinutes: number,
    ): SpanLayout<T> => {
      const sorted = sortSpans(items);
      const origin = sorted[0]?.start.getTime() ?? 0;
      const placed: PlacedSpan<T>[] = [];
      const state: LaneState<T> = {
        cluster: [],
        clusterEnd: Number.NEGATIVE_INFINITY,
        laneEnds: [],
      };
      let minutes = 0;

      for (const item of sorted) {
        // A span that starts after every lane is free begins a new cluster of lanes.
        if (item.start.getTime() >= state.clusterEnd) {
          closeCluster(state);
        }

        const span = placeInLane(state, item, { minimumMinutes, origin });

        placed.push(span);
        minutes = Math.max(minutes, span.top + span.height);
      }

      closeCluster(state);

      return { minutes, placed };
    },
    [closeCluster, placeInLane, sortSpans],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getSpansOf, getSpanStyle, placeSpans };
}
