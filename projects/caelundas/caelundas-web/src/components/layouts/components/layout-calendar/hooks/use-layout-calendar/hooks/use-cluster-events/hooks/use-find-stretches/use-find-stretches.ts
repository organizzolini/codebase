import { useCallback } from "react";

import { CLUSTER_MINIMUM_MILLISECONDS } from "../../../use-layout-calendar-clusters/calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  CrowdedTime,
  EventSpan,
  UseFindStretchesResult,
} from "./use-find-stretches.types";

// 🧩 Hook

/**
 * Gives where a day's events are crowded: the stretches to merge within, and the events outside them.
 */
export function useFindStretches(): UseFindStretchesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * When over the limit stand side by side; spans come sorted.
   */
  const findCrowded = useCallback(
    (spans: readonly EventSpan[], limit: number): CrowdedTime[] => {
      const crowded: CrowdedTime[] = [];
      // The latest ends begun so far, one more than the limit, earliest first.
      let latest = new Float64Array();

      for (const { end, start } of spans) {
        // A typed array sorts its numbers with no comparator.
        latest = Float64Array.of(...latest, end)
          .toSorted()
          .slice(-(limit + 1));

        // More than the limit stand side by side until the first of these ends.
        const until = latest.length > limit ? latest[0] : undefined;

        if (until === undefined || until <= start) {
          continue;
        }

        const last = crowded.at(-1);

        // A time that only touches the last is one of its own.
        if (last !== undefined && start < last.end) {
          last.end = Math.max(last.end, until);
        } else {
          crowded.push({ end: until, start });
        }
      }

      return crowded;
    },
    [],
  );

  /**
   * The events overlapping a crowded time, in order of start as given.
   */
  const listTouching = useCallback(
    (
      spans: readonly EventSpan[],
      crowded: Readonly<CrowdedTime>,
    ): CalendarEventRecord[] => {
      const touching: CalendarEventRecord[] = [];

      for (const span of spans) {
        if (span.start < crowded.end && span.end > crowded.start) {
          touching.push(span.event);
        }
      }

      return touching;
    },
    [],
  );

  /**
   * Each event over the time it is drawn, however short it is.
   */
  const toSpans = useCallback(
    (events: readonly CalendarEventRecord[]): EventSpan[] => {
      const spans: EventSpan[] = [];

      for (const event of events) {
        const start = event.start.getTime();
        const end = Math.max(
          event.end.getTime(),
          start + CLUSTER_MINIMUM_MILLISECONDS,
        );

        spans.push({ end, event, start });
      }

      return spans;
    },
    [],
  );

  /**
   * Splits events into crowded stretches, two sharing an event made one.
   */
  const findStretches = useCallback(
    (
      events: readonly CalendarEventRecord[],
      limit: number,
    ): ReturnType<UseFindStretchesResult["findStretches"]> => {
      const spans = toSpans(events);
      const quiet = new Set(events);
      const stretches: Set<CalendarEventRecord>[] = [];

      for (const crowded of findCrowded(spans, limit)) {
        const touching = listTouching(spans, crowded);
        const [first] = touching;
        const last = stretches.at(-1);

        // Listed by start, so the last stretch shares an event only if it holds the first.
        if (first !== undefined && last?.has(first) === true) {
          for (const event of touching) {
            last.add(event);
          }
        } else {
          stretches.push(new Set(touching));
        }

        for (const event of touching) {
          quiet.delete(event);
        }
      }

      return { quiet: [...quiet], stretches };
    },
    [findCrowded, listTouching, toSpans],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { findStretches };
}
