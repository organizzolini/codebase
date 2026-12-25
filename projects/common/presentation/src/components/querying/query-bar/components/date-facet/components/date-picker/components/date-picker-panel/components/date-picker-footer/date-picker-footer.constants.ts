import type { DatePickerMode } from "../../../../date-picker.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the button to the current period reads in each mode. */
export const TODAY_LABELS: Readonly<Record<DatePickerMode, string>> = {
  day: "Today",
  month: "This month",
  week: "This week",
  year: "This year",
};
