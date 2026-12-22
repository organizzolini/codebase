import { useCallback } from "react";

import { OPEN_EDGE_LABEL } from "../../../../../../../calendar-frame/events-api.constants";

import type { UseEventStampsResult } from "./use-event-stamps.types";

// 🧩 Hook

/**
 * Gives the writers of an instant in a zone: its year, its day, its time of day, and its day and time.
 */
export function useEventStamps(): UseEventStampsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  /**
   * Reads the calendar year of an instant in a zone.
   */
  const readYear = useCallback((date: Date, timeZone: string): string => {
    return date.toLocaleDateString("en-US", { timeZone, year: "numeric" });
  }, []);

  /**
   * Writes a day's heading in a zone, such as "Wed 25".
   */
  const formatDayHeading = useCallback(
    (day: Date, timeZone: string): string => {
      const weekday = day.toLocaleDateString("en-US", {
        timeZone,
        weekday: "short",
      });
      const date = day.toLocaleDateString("en-US", {
        day: "numeric",
        timeZone,
      });

      return `${weekday} ${date}`;
    },
    [],
  );

  /**
   * An instant's time of day in a zone, "10:20 AM", plain space; an open edge's label.
   */
  const formatEventTime = useCallback(
    (date: Date | null, timeZone: string): string => {
      if (date === null) {
        return OPEN_EDGE_LABEL;
      }

      return date
        .toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          timeZone,
        })
        .replaceAll(" ", " ");
    },
    [],
  );

  /** Writes a moment's day and time in a zone, year optional, or an open edge's label. */
  const formatEventStamp = useCallback(
    (date: Date | null, timeZone: string, withYear = false): string => {
      if (date === null) {
        return OPEN_EDGE_LABEL;
      }

      return date
        .toLocaleString("en-US", {
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          month: "short",
          timeZone,
          ...(withYear && { year: "numeric" }),
        })
        .replaceAll(" ", " ");
    },
    [],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatDayHeading, formatEventStamp, formatEventTime, readYear };
}
