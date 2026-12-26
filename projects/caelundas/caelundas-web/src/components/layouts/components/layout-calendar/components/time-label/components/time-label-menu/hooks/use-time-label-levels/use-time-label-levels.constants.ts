import { Calendar, CalendarDays, CalendarRange, Grid3x3 } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The levels a time label can be on, finest first.
 */
export const TIME_LABEL_LEVELS = [
  "minute",
  "hour",
  "day",
  "week",
  "month",
  "year",
] as const;

/**
 * The levels a time label's menu opens, with their icons.
 */
export const OPENABLE_LEVELS = [
  { Icon: Calendar, label: "Open day", level: "day" },
  { Icon: CalendarRange, label: "Open week", level: "week" },
  { Icon: CalendarDays, label: "Open month", level: "month" },
  { Icon: Grid3x3, label: "Open year", level: "year" },
] as const;
