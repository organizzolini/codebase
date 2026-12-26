import type { LayoutName } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { DatePickerMode } from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/** The period a layout draws from the start date. */
export const LAYOUT_UNITS: Readonly<
  Partial<Record<LayoutName, DatePickerMode>>
> = {
  "calendar-day": "day",
  "calendar-month": "month",
  "calendar-week": "week",
  "calendar-year": "year",
};
