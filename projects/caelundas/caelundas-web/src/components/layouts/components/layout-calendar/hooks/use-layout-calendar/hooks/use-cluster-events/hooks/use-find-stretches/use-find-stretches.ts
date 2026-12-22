import { useCallback } from "react";

import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../../../calendar-frame/events-api.constants";
import { CLUSTER_MINIMUM_MILLISECONDS } from "../../../use-layout-calendar-clusters/calendar-clusters.constants";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  CrowdedTime,
  DrawnEvent,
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
   * When over the limit stand side by side; drawn events come sorted.
   */
  const findCrowded = useCallback(
    (drawnEvents: readonly DrawnEvent[], limit: number): CrowdedTime[] => {
      const crowded: CrowdedTime[] = [];
      // The latest ends begun so far, one more than the limit, earliest first.
      let latest = new Float64Array();

      for (const { end, start } of drawnEvents) {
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
      drawnEvents: readonly DrawnEvent[],
      crowded: Readonly<CrowdedTime>,
    ): CalendarEventRecord[] => {
      const touching: CalendarEventRecord[] = [];

      for (const drawn of drawnEvents) {
        if (drawn.start < crowded.end && drawn.end > crowded.start) {
          touching.push(drawn.event);
        }
      }

      return touching;
    },
    [],
  );

  /**
   * Each event over the time it is drawn, however short it is.
   */
  const toDrawnEvents = useCallback(
    (events: readonly CalendarEventRecord[]): DrawnEvent[] => {
      const drawnEvents: DrawnEvent[] = [];

      for (const event of events) {
        const start = (event.start ?? OPEN_START).getTime();
        const end = Math.max(
          (event.end ?? OPEN_END).getTime(),
          start + CLUSTER_MINIMUM_MILLISECONDS,
        );

        drawnEvents.push({ end, event, start });
      }

      return drawnEvents;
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
      const drawnEvents = toDrawnEvents(events);
      const quiet = new Set(events);
      const stretches: Set<CalendarEventRecord>[] = [];

      for (const crowded of findCrowded(drawnEvents, limit)) {
        const touching = listTouching(drawnEvents, crowded);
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
    [findCrowded, listTouching, toDrawnEvents],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { findStretches };
}
