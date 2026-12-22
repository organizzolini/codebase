import {
  OPEN_EDGE_LABEL,
  OPEN_END,
  OPEN_START,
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
 * Writes the days and times a bar is drawn between, in the zone its dates carry: an instant once, and an open edge as its label.
 */
export function formatDrawnTimes(start: Date, end: Date): string {
  const [first, last] = [start, end].map((date) =>
    date
      .toLocaleString("en-US", {
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
        month: "short",
      })
      .replaceAll("\u202F", " "),
  );

  if (start.getTime() === end.getTime()) {
    return String(first);
  }

  const from =
    start.getTime() === OPEN_START.getTime() ? OPEN_EDGE_LABEL : first;
  const to = end.getTime() === OPEN_END.getTime() ? OPEN_EDGE_LABEL : last;

  return `${String(from)} – ${String(to)}`;
}

// 🔏 Private Functions
