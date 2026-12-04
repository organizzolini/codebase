import { useMemo } from "react";

import {
  MINUTES_PER_DAY,
  MINUTES_PER_HOUR,
  UNIT_FORMATS,
} from "../../../components/calendar-display/events-calendar/components/calendar-format/calendar-format.constants";

import type { DurationUnit } from "../../../components/calendar-display/events-calendar/components/calendar-format/calendar-format.types";
import type { UseEventStampResult } from "./use-event-stamp.types";

// 🧩 Hook

/**
 * Formats an event's duration and its stamp.
 */
export function useEventStamp(): UseEventStampResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers
  const result = useMemo(() => {
    /** Writes one moment's day and time in a zone. */
    const formatEventStamp = (
      date: Date,
      timeZone: string,
      withYear = false,
    ): string => {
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
    };
    /** Names a duration in days, hours and minutes, skipping zero units. */
    const formatDuration = (minutes: number): string => {
      if (minutes === 0) {
        return "Instant";
      }

      const counts: [number, DurationUnit][] = [
        [Math.floor(minutes / MINUTES_PER_DAY), "day"],
        [Math.floor((minutes % MINUTES_PER_DAY) / MINUTES_PER_HOUR), "hour"],
        [minutes % MINUTES_PER_HOUR, "minute"],
      ];

      return counts
        .filter(([count]) => count > 0)
        .map(([count, unit]) => UNIT_FORMATS[unit].format(count))
        .join(", ");
    };

    return { formatDuration, formatEventStamp };
  }, []);

  // ♻️ Lifecycle

  // 🎁 Result
  return { ...result };
}
