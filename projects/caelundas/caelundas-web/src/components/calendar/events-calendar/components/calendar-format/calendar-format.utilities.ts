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

// 🔏 Private Functions
