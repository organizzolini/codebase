import { useCallback } from "react";

import { HOURS_PER_HALF_DAY } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.constants";
import { WEEKDAY_LABELS } from "../../../../../../../query-bar/query-string.constants";
import { useEventGroupKeys } from "../use-event-group-keys/use-event-group-keys";

import type { UseEventGroupTimeResult } from "./use-event-group-time.types";

// 🧩 Hook

/**
 * Writes the derived time keys events are grouped by as their headings.
 */
export function useEventGroupTime(): UseEventGroupTimeResult {
  // 🪝 Hooks
  const { ownerOfTimeKey } = useEventGroupKeys();

  // 🏗 Setup
  const formatTimeKey = useCallback(
    (key: string): string => {
      const owner = ownerOfTimeKey(key);

      if (owner === undefined) {
        return key;
      }

      const period = owner.replace(/^end-/u, "");
      const raw = key.slice(owner.length + 1);
      const formatters: Readonly<Record<string, (value: string) => string>> = {
        century: (value) => `${value}s`,
        day: formatDayHeading,
        decade: (value) => `${value}s`,
        hour: formatHourHeading,
        month: formatMonthHeading,
        week: formatWeekHeading,
        weekday: (value) => WEEKDAY_LABELS[Number(value)] ?? key,
        year: (value) => value,
      };

      return formatters[period]?.(raw) ?? key;
    },
    [ownerOfTimeKey],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { formatTimeKey };
}

// 🔏 Private Functions

/**
 * Formats a `YYYY-MM-DD` day value as a full US weekday-and-date heading.
 */
function formatDayHeading(raw: string): string {
  return new Date(`${raw}T12:00:00.000Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
  });
}

/**
 * Formats a two-digit `00..23` hour value as a twelve-hour clock heading.
 */
function formatHourHeading(raw: string): string {
  const hour = Number(raw);
  const twelve = hour % HOURS_PER_HALF_DAY || HOURS_PER_HALF_DAY;

  return `${String(twelve)} ${hour < HOURS_PER_HALF_DAY ? "AM" : "PM"}`;
}

/**
 * Formats a `YYYY-MM` month value as a month-and-year heading.
 */
function formatMonthHeading(raw: string): string {
  return new Date(`${raw}-15T12:00:00.000Z`).toLocaleDateString("en-US", {
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  });
}

/**
 * Formats a `YYYY-MM-DD` week-start value as a "Week of …" heading.
 */
function formatWeekHeading(raw: string): string {
  return `Week of ${new Date(`${raw}T12:00:00.000Z`).toLocaleDateString(
    "en-US",
    {
      day: "numeric",
      month: "long",
      timeZone: "UTC",
      year: "numeric",
    },
  )}`;
}
