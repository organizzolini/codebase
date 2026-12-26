import type { LayoutName } from "../../layout-names.types";
import type { RelativePeriod } from "@codebase/presentation";

// 🔐 Private Constants

// 🔑 Public Constants

/** The period each calendar draws; the other layouts draw any. */
export const CALENDAR_PERIODS: Readonly<
  Partial<Record<LayoutName, null | RelativePeriod>>
> = {
  "calendar-day": null,
  "calendar-month": "this-month",
  "calendar-week": "this-week",
  "calendar-year": "this-year",
};
