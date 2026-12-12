import { useCallback } from "react";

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
   * Writes the time of day an instant falls on in a zone, such as "10:20 AM"; plain space, not narrow.
   */
  const formatEventTime = useCallback(
    (date: Date, timeZone: string): string => {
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

  /** Writes one moment's day and time in a zone, with the year on request. */
  const formatEventStamp = useCallback(
    (date: Date, timeZone: string, withYear = false): string => {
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
