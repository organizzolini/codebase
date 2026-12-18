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
   * An instant's time of day in a zone, "10:20 AM", plain space.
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

  /** Writes a moment's day and time in a zone, year optional. */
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
