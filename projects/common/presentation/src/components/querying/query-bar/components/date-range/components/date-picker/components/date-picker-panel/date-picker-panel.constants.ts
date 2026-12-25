import type { DatePickerMode, RelativePeriod } from "../../date-picker.types";

// 🔐 Private Constants

// 🔑 Public Constants

export const DAY_MILLISECONDS = 86_400_000;

/** The modes, finest first, as the picker's strip lists them. */
export const DATE_PICKER_MODES: readonly {
  id: DatePickerMode;
  label: string;
}[] = [
  { id: "day", label: "Day" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "year", label: "Year" },
];

/** The modes' sizes, finest first, to compare them. */
export const MODE_RANKS: Readonly<Record<DatePickerMode, number>> = {
  day: 0,
  month: 2,
  week: 1,
  year: 3,
};

/** How many months a month or year span holds. */
export const MODE_MONTHS: Readonly<Record<"month" | "year", number>> = {
  month: 1,
  year: 12,
};

/** A month's short name by its index. */
export const MONTH_LABELS: readonly string[] = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** The word Today applies in each mode that has one. */
export const MODE_PERIODS: Readonly<
  Partial<Record<DatePickerMode, RelativePeriod>>
> = { month: "this-month", week: "this-week", year: "this-year" };
