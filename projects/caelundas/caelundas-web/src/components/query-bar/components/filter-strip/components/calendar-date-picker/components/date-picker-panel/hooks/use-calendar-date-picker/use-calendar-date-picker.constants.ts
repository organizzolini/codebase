import type { LayoutName } from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { DatePickerMode } from "../../../../calendar-date-picker.types";

// 🔐 Private Constants

// 🔑 Public Constants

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

/** The unit a layout draws from the start date. */
export const LAYOUT_UNITS: Readonly<
  Partial<Record<LayoutName, DatePickerMode>>
> = {
  "calendar-day": "day",
  "calendar-month": "month",
  "calendar-week": "week",
};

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
