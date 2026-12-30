import {
  getLayoutDays,
  getRangeDays,
  parseCalendarDate,
  toDays,
} from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { readDateView } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout/date-rules.utilities";
import { readOpeningLayout } from "../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.utilities";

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

/** The window the page reads, and the first day filtered, else of the period: a month's own, not its grid's. */
function readSkyfieldPeriod(
  dates: readonly [string, string] | undefined,
  linkLayout: LayoutName | undefined,
): SkyfieldPeriod {
  // The one the page opens on, so the two read the same days.
  const layout = readOpeningLayout(linkLayout);
  const { day, lastDay, scale } = readDateView(dates, layout);
  const anchor = parseCalendarDate(day, new Date());
  const days = toDays(
    getLayoutDays(layout, anchor, { lastDay, scale }).visible,
  );
  // A month's grid shows days of its neighbors.
  const isMonth = layout === undefined || layout === "calendar-month";

  return {
    days,
    skyDate: day ?? (isMonth ? toDays(getRangeDays(anchor)) : days)[0],
  };
}
