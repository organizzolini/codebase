import type {
  LayoutName,
  TimelineScale,
} from "../../../../../../../layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { DerivedPeriodId } from "../../../../../use-group-query/event-groups.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The periods a calendar layout divides by.
 */
export const LOCKED_CALENDAR_GROUPS: Readonly<
  Partial<Record<LayoutName, readonly DerivedPeriodId[]>>
> = {
  "calendar-day": ["day"],
  "calendar-month": ["month", "week", "day"],
  "calendar-week": ["week", "day"],
};

/**
 * The periods the timeline divides by at each scale.
 */
export const LOCKED_TIMELINE_GROUPS: Readonly<
  Record<TimelineScale, readonly DerivedPeriodId[]>
> = {
  day: ["day"],
  month: ["month", "day"],
  week: ["week", "day"],
  year: ["year", "month"],
};
