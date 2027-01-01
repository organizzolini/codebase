import type { DerivedPeriodId } from "../use-group-query/event-groups.types";
import type {
  LayoutName,
  TimelineScale,
} from "../use-layout-parameters/layout-names.types";

// 🔐 Private Constants

const COLOR_HINT = "Colors events by the first group";

const DIVIDE_HINT = "Divides each day into a column per group";

// 🔑 Public Constants

/**
 * The periods a calendar layout divides by.
 */
export const LOCKED_CALENDAR_GROUPS: Readonly<
  Partial<Record<LayoutName, readonly DerivedPeriodId[]>>
> = {
  "calendar-day": ["week", "day"],
  "calendar-month": ["month", "week", "day"],
  "calendar-week": ["week", "day"],
  "calendar-year": ["year", "month"],
};

/**
 * The periods the timeline divides by at each scale.
 */
export const LOCKED_TIMELINE_GROUPS: Readonly<
  Record<TimelineScale, readonly DerivedPeriodId[]>
> = {
  day: ["day"],
  month: ["month", "week", "day"],
  week: ["month", "week", "day"],
  year: ["year", "month"],
};

/**
 * What the strip says of a layout with no rows to section.
 */
export const LAYOUT_HINTS: Readonly<Partial<Record<LayoutName, string>>> = {
  "calendar-day": DIVIDE_HINT,
  "calendar-month": COLOR_HINT,
  "calendar-week": DIVIDE_HINT,
  "calendar-year": COLOR_HINT,
  skyfield: COLOR_HINT,
};
