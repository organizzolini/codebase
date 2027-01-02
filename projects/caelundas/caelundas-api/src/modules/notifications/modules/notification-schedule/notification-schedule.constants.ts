import type { RangeWarning } from "../notification-message/notification-message.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** How late a moment can still be sent, such as after an outage. */
export const LATEST_MILLISECONDS = 3_600_000;

/** The days a subscription is kept past its last, for it to be extended. */
export const KEPT_DAYS = 30;

/** The most pushes sent at once. */
export const CONCURRENT_PUSHES = 50;

/** When each warning is sent: at noon, so many days from the range's edge. */
export const WARNINGS: readonly Readonly<{
  day: "firstDay" | "lastDay";
  daysBefore: number;
  warning: RangeWarning;
}>[] = [
  { day: "firstDay", daysBefore: 1, warning: "starts-tomorrow" },
  { day: "lastDay", daysBefore: 3, warning: "ends-soon" },
  { day: "lastDay", daysBefore: 0, warning: "ends-today" },
];

/** The hour of the day warnings are sent at. */
export const WARNING_HOUR = 12;
