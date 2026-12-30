import {
  fitScale,
  framedDay,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import type { LayoutName, TimelineScale } from "../../layout-names.types";

// 🌎 Public Functions

/** What a shown layout takes of the link's days: the day it opens on, a range's last and scale. */
// Takes the days read, so reading them is the caller's call and no deeper.
export function readDateView(
  dates: readonly [string, string] | undefined,
  layout: LayoutName | undefined,
): Readonly<{ day?: string; lastDay?: string; scale?: TimelineScale }> {
  if (dates === undefined) return {};

  const [first, lastDay] = dates;
  const isCalendar =
    layout === "calendar-day" ||
    layout === "calendar-week" ||
    layout === "calendar-month" ||
    layout === "calendar-year";

  return isCalendar
    ? { day: framedDay(dates) }
    : { day: first, lastDay, scale: fitScale(dates) };
}

// 🔏 Private Functions
