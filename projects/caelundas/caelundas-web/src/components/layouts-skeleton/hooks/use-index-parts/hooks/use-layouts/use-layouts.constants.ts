import type { DatePickerMode } from "../../../../../query-bar/components/date-facet/components/calendar-date-picker/calendar-date-picker.types";
import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The period a layout draws from the start date. */
export const LAYOUT_UNITS: Readonly<
  Partial<Record<LayoutName, DatePickerMode>>
> = {
  "calendar-day": "day",
  "calendar-month": "month",
  "calendar-week": "week",
};
