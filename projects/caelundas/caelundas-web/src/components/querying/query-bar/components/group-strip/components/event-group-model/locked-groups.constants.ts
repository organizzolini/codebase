import type {
  LayoutName,
  TimelineScale,
} from "../../../../../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { DerivedPeriodId } from "./event-groups.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * The periods a calendar layout divides by, drawn before the user's groups.
 */
export const LOCKED_CALENDAR_GROUPS: Readonly<
  Partial<Record<LayoutName, readonly DerivedPeriodId[]>>
> = {
  day: ["day"],
  month: ["month", "week", "day"],
  week: ["week", "day"],
};

/**
 * The periods the timeline divides by at each scale, drawn after the user's groups.
 */
export const LOCKED_TIMELINE_GROUPS: Readonly<
  Record<TimelineScale, readonly DerivedPeriodId[]>
> = {
  day: ["day"],
  month: ["month", "day"],
  week: ["week", "day"],
  year: ["year", "month"],
};
