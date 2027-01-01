import type {
  UseNotificationDaysParameters,
  UseNotificationDaysResult,
} from "./use-notification-days.types";

// 🧩 Hook

/**
 * Writes the days a subscription runs as a person says them.
 */
export function useNotificationDays(
  parameters: Readonly<UseNotificationDaysParameters>,
): UseNotificationDaysResult {
  const { firstDay, lastDay } = parameters;

  // 🪝 Hooks

  // 🏗 Setup
  const from = firstDay === null ? "" : `from ${formatDay(firstDay)} `;
  const until = lastDay === null ? "you turn them off" : formatDay(lastDay);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { days: `${from}until ${until}` };
}

// 🔏 Private Functions

/** A `YYYY-MM-DD` day with its month's name. */
function formatDay(day: string): string {
  return new Date(day).toLocaleDateString("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
  });
}
