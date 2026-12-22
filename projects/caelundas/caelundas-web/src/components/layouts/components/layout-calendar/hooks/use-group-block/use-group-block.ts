import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../calendar-frame/events-api.constants";
import { MINUTE_MILLISECONDS } from "../../components/event-group-calendar/event-group-calendar.constants";

import { useBlockSpans } from "./hooks/use-block-spans/use-block-spans";

import type {
  LaneState,
  PlacedSpan,
  Span,
  SpanLayout,
} from "../../components/event-group-calendar/event-group-calendar.types";
import type { UseGroupBlockResult } from "./use-group-block.types";

// 🧩 Hook

/**
 * Places a group block's subgroup spans as a time grid: each span's range, percent position and lane.
 */
export function useGroupBlock(): UseGroupBlockResult {
  // 🪝 Hooks
  const { getSpansOf, getSpanStyle } = useBlockSpans();

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Tells the cluster's spans their shared lane count, then starts anew.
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
   * Puts a span in the first lane free at its start.
   */
  const placeInLane = useCallback(
    <T extends Span>(
      state: LaneState<T>,
      item: T,
      context: Readonly<{ minimumMinutes: number; origin: number }>,
    ): PlacedSpan<T> => {
      const start = (item.start ?? OPEN_START).getTime();
      const end = Math.max(
        (item.end ?? OPEN_END).getTime(),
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
   * Orders spans by start; the sort using it is stable.
   */
  const compareSpanStarts = useCallback(
    (left: Span, right: Span): number =>
      (left.start ?? OPEN_START).getTime() -
      (right.start ?? OPEN_START).getTime(),
    [],
  );

  /**
   * Lays spans out by start and length, in lanes where they overlap.
   */
  const placeSpans = useCallback(
    <T extends Span>(
      items: readonly T[],
      minimumMinutes: number,
    ): SpanLayout<T> => {
      const sorted = items.toSorted(compareSpanStarts);
      const origin = (sorted[0]?.start ?? OPEN_START).getTime();
      const placed: PlacedSpan<T>[] = [];
      const state: LaneState<T> = {
        cluster: [],
        clusterEnd: Number.NEGATIVE_INFINITY,
        laneEnds: [],
      };
      let minutes = 0;

      for (const item of sorted) {
        // A span that starts after every lane is free begins a new cluster of lanes.
        if ((item.start ?? OPEN_START).getTime() >= state.clusterEnd) {
          closeCluster(state);
        }

        const span = placeInLane(state, item, { minimumMinutes, origin });

        placed.push(span);
        minutes = Math.max(minutes, span.top + span.height);
      }

      closeCluster(state);

      return { minutes, placed };
    },
    [closeCluster, compareSpanStarts, placeInLane],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { getSpansOf, getSpanStyle, placeSpans };
}
