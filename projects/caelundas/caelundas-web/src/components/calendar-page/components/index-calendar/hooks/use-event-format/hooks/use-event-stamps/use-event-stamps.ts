import { useCallback } from "react";

import {
  OPEN_EDGE_LABEL,
  OPEN_EDGE_TIMES,
} from "../../../../../../../calendar-frame/events-api.constants";

import type { UseEventStampsResult } from "./use-event-stamps.types";

// 🧩 Hook

/**
 * Gives the writers of an instant in a zone: its year, its time of day, and its day and time.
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
   * An instant's time of day in a zone, "10:20 AM", plain space.
   */
  const formatEventTime = useCallback(
    (date: Date, timeZone: string): string => {
      if (OPEN_EDGE_TIMES.has(date.getTime())) {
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

  /** Writes a moment's day and time in a zone, year optional. */
  const formatEventStamp = useCallback(
    (date: Date, timeZone: string, withYear = false): string => {
      if (OPEN_EDGE_TIMES.has(date.getTime())) {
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
  return { formatEventStamp, formatEventTime, readYear };
}
