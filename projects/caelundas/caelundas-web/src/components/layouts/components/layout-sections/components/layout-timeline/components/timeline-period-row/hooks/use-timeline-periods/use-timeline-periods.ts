import { useMemo } from "react";

import { useCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";

import type {
  TimelinePeriod,
  UseTimelinePeriodsProperties,
  UseTimelinePeriodsResult,
} from "./use-timeline-periods.types";

// 🧩 Hook

/**
 * Gives the months over a week's or month's days, or the year and its halves over the quarters.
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
  const rows = useMemo((): TimelinePeriod[][] => {
    // The range ends at the midnight after its last day.
    const lastDay = formatCalendarDate(new Date(end - 1), timeZone);
    /** The range's periods, at most two of them. */
    const split = (
      toLabel: (moment: Date) => string,
      turnDay: string,
    ): TimelinePeriod[] => {
      const [first, last] = [
        toLabel(new Date(start)),
        toLabel(new Date(end - 1)),
      ];

      if (first === last) {
        return [{ label: first, length: end - start }];
      }

      const turn = getZonedMidnight(turnDay, timeZone).getTime();

      return [
        { label: first, length: turn - start },
        { label: last, length: end - turn },
      ];
    };

    if (scale === "day") {
      return [];
    }

    if (scale === "year") {
      const year = lastDay.slice(0, 4);
      const toMonth = (moment: Date): string =>
        formatCalendarDate(moment, timeZone).slice(5, 7);

      return [
        split(() => year, lastDay),
        split(
          (moment) => `${toMonth(moment) < "07" ? "H1" : "H2"} ${year}`,
          `${year}-07-01`,
        ),
      ];
    }

    return [
      split(
        (moment) =>
          moment.toLocaleDateString("en-US", {
            month: "long",
            timeZone,
            year: "numeric",
          }),
        `${lastDay.slice(0, 7)}-01`,
      ),
    ];
  }, [end, formatCalendarDate, getZonedMidnight, scale, start, timeZone]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { rows };
}
