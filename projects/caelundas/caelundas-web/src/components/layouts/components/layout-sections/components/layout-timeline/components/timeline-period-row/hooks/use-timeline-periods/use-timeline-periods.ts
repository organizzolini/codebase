import { useMemo } from "react";

import { useCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

import type {
  UseTimelinePeriodsProperties,
  UseTimelinePeriodsResult,
} from "./use-timeline-periods.types";

// 🧩 Hook

/**
 * Gives the months over a week's or month's days, or the year over its quarters.
 */
export function useTimelinePeriods(
  properties: Readonly<UseTimelinePeriodsProperties>,
): UseTimelinePeriodsResult {
  const { range, scale, timeZone } = properties;
  const start = range.start.getTime();
  const end = range.end.getTime();

  // 🪝 Hooks
  const { formatCalendarDate, getZonedMidnight } = useCalendarDays();

  // 🏗 Setup
  const periods = useMemo(() => {
    if (scale === "day") {
      return [];
    }

    const toLabel = (moment: number): string =>
      new Date(moment).toLocaleDateString("en-US", {
        month: scale === "year" ? undefined : "long",
        timeZone,
        year: "numeric",
      });
    // The range ends at the midnight after its last day.
    const [first, last] = [toLabel(start), toLabel(end - 1)];

    if (first === last) {
      return [{ label: first, length: end - start }];
    }

    // No range is long enough to hold more than one turn of the month.
    const lastDay = formatCalendarDate(new Date(end - 1), timeZone);
    const turn = getZonedMidnight(
      `${lastDay.slice(0, 7)}-01`,
      timeZone,
    ).getTime();

    return [
      { label: first, length: turn - start },
      { label: last, length: end - turn },
    ];
  }, [end, formatCalendarDate, getZonedMidnight, scale, start, timeZone]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { periods };
}
