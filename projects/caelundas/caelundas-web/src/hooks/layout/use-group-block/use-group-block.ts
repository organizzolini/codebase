import {
  BLOCK_MAXIMUM_MINUTES,
  CARD_MINIMUM_MINUTES,
  HEADER_MINUTES,
  MINUTE_MILLISECONDS,
} from "../../../components/layouts/layout-calendar-week/components/calendar-group-block/calendar-group-block.constants";

import type {
  GroupSpan,
  LaneState,
  PlacedSpan,
  Span,
  SpanLayout,
} from "../../../components/layouts/layout-calendar-week/components/calendar-group-block/calendar-group-block.types";
import type { CalendarEventGroup } from "../../../components/querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { UseGroupBlockResult } from "./use-group-block.types";
import type { CSSProperties } from "react";

// 🧩 Hook

/**
 * Gives the group block functions.
 */
export function useGroupBlock(): UseGroupBlockResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { getOpenBlockMinutes, getSpansOf, getSpanStyle, placeSpans };
}

// 🔏 Private Functions

/**
 * Tells each span of the cluster how many lanes it shares, and starts a new cluster.
 */
function closeCluster<T extends Span>(state: LaneState<T>): void {
  for (const span of state.cluster) {
    span.lanes = state.laneEnds.length;
  }

  state.cluster = [];
  state.clusterEnd = Number.NEGATIVE_INFINITY;
  state.laneEnds = [];
}

/**
 * The minutes an open block needs: its header and the room its events take laid out in lanes, never past the cap.
 */
function getOpenBlockMinutes(
  members: readonly Span[],
  extraHeaders = 0,
): number {
  const { minutes } = placeSpans(members, CARD_MINIMUM_MINUTES);

  return Math.min(
    HEADER_MINUTES * (1 + extraHeaders) + minutes,
    BLOCK_MAXIMUM_MINUTES,
  );
}

/**
 * The spans of subgroups: each from its earliest start to its latest end.
 */
function getSpansOf(groups: readonly CalendarEventGroup[]): GroupSpan[] {
  const spans: GroupSpan[] = [];

  for (const group of groups) {
    let start = Number.POSITIVE_INFINITY;
    let end = Number.NEGATIVE_INFINITY;

    for (const event of group.events) {
      start = Math.min(start, event.start.getTime());
      end = Math.max(end, event.end.getTime());
    }

    spans.push({ end: new Date(end), group, start: new Date(start) });
  }

  return spans;
}

/**
 * Positions a placed span in its block by percent: down by its start, tall by its minutes, across by its lane.
 */
function getSpanStyle<T extends Span>(
  placed: Readonly<PlacedSpan<T>>,
  minutes: number,
): CSSProperties {
  return {
    height: `${String((placed.height / minutes) * 100)}%`,
    left: `${String((placed.lane / placed.lanes) * 100)}%`,
    top: `${String((placed.top / minutes) * 100)}%`,
    width: `${String(100 / placed.lanes)}%`,
  };
}

/**
 * Puts a span in the first lane that is free at its start.
 */
function placeInLane<T extends Span>(
  state: LaneState<T>,
  item: T,
  context: Readonly<{ minimumMinutes: number; origin: number }>,
): PlacedSpan<T> {
  const start = item.start.getTime();
  const end = Math.max(
    item.end.getTime(),
    start + context.minimumMinutes * MINUTE_MILLISECONDS,
  );

  // A loop rather than a callback keeps the call stack shallow.
  let lane = 0;

  while (lane < state.laneEnds.length && (state.laneEnds[lane] ?? 0) > start) {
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
}

/**
 * Lays spans out as a time grid: at their start and length, in lanes where they overlap.
 */
function placeSpans<T extends Span>(
  items: readonly T[],
  minimumMinutes: number,
): SpanLayout<T> {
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
}
