import {
  OPEN_EDGE_LABEL,
  OPEN_EDGE_TIMES,
} from "../../../../../calendar-frame/events-api.constants";

// 🌎 Public Functions

/**
 * Writes a `YYYY-MM-DD` day in full, such as "Wednesday, March 4, 2026".
 */
export function formatCalendarDay(day: string): string {
  // Noon UTC of the day reads as that same day in UTC, whatever the zone.
  return new Date(`${day}T12:00:00.000Z`).toLocaleDateString("en-US", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    weekday: "long",
    year: "numeric",
  });
}

/**
 * Writes the two times of a drawn bar, an instant's once, in the reader's zone.
 */
export function formatDrawnTimes(start: Date, end: Date): string {
  return start.getTime() === end.getTime()
    ? formatDrawnTime(start)
    : `${formatDrawnTime(start)} – ${formatDrawnTime(end)}`;
}

// 🔏 Private Functions

/**
 * Writes one side of a drawn bar, such as "Mar 4, 10:20 AM".
 */
function formatDrawnTime(date: Date): string {
  return OPEN_EDGE_TIMES.has(date.getTime())
    ? OPEN_EDGE_LABEL
    : date
        .toLocaleString("en-US", {
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          month: "short",
        })
        .replaceAll("\u202F", " ");
}
