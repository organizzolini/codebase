import { useMemo } from "react";

import { MINUTE_MILLISECONDS } from "../../../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.constants";

import type {
  LaneState,
  PlacedSpan,
  Span,
  SpanLayout,
} from "../../../../../components/calendar-display/events-calendar/components/calendar-grid/components/calendar-group-block/calendar-group-block.types";
import type { UseSpanLayoutResult } from "./use-span-layout.types";

// 🧩 Hook

/**
 * Lays spans out as a time grid, in lanes where they overlap.
 */
export function useSpanLayout(): UseSpanLayoutResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Closes the open cluster of spans. */
    const closeCluster = <T extends Span>(state: LaneState<T>): void => {
      for (const span of state.cluster) {
        span.lanes = state.laneEnds.length;
      }

      state.cluster = [];
      state.clusterEnd = Number.NEGATIVE_INFINITY;
      state.laneEnds = [];
    };
    /** Places a span in the first free lane. */
    const placeInLane = <T extends Span>(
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
    };
    const placeSpans = <T extends Span>(
      items: readonly T[],
      minimumMinutes: number,
    ): SpanLayout<T> => {
      const sorted = items.toSorted(
        (left, right) => left.start.getTime() - right.start.getTime(),
      );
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
    };

    return { placeSpans };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
