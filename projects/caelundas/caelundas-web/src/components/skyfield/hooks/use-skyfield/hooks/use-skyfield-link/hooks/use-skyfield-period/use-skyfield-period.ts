import {
  getLayoutDays,
  getRangeDays,
  parseCalendarDate,
  toDays,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { readDateView } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";

import type { LayoutName } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type {
  SkyfieldPeriod,
  UseSkyfieldPeriodResult,
} from "./use-skyfield-period.types";

// 🧩 Hook

/**
 * Gives a reader of the days the sky behind a layout stands for.
 */
export function useSkyfieldPeriod(): UseSkyfieldPeriodResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { readSkyfieldPeriod };
}

// 🔏 Private Functions

/** The filtered days, else those the layout shows today; the sky is their first, a month grid's being the month's. */
function readSkyfieldPeriod(
  dates: readonly [string, string] | undefined,
  layout: LayoutName | undefined,
): SkyfieldPeriod {
  if (dates !== undefined) {
    const { day = dates[0] } = readDateView(dates, layout);

    return { days: dates, skyDate: day };
  }

  const today = parseCalendarDate(undefined, new Date());
  // Both widths open on a month, whose grid shows days of its neighbors.
  const days = toDays(
    layout === undefined || layout === "calendar-month"
      ? getRangeDays(today)
      : getLayoutDays(layout, today).visible,
  );

  return { days, skyDate: days[0] };
}
