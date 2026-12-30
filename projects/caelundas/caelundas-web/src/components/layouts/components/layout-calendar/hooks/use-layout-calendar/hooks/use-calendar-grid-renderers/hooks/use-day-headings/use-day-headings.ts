import { createElement, use, useCallback } from "react";

import { useOpenPlaces } from "../../../../../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-places/use-open-places";
import { useCalendarDays } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useDayFormat } from "../../../../../../../../../calendar-page/components/index-calendar/hooks/use-day-format/use-day-format";
import { CalendarAllDayControl } from "../../../../../../components/calendar-all-day/components/calendar-all-day-control/calendar-all-day-control";
import { usePeriodBands } from "../../../../../../components/calendar-month-grid/hooks/use-period-bands/use-period-bands";
import { CalendarGroupsContext } from "../../../../../../layout-calendar.constants";
import { NO_PLACES } from "../../use-calendar-grid-renderers.constants";

import type { AllDayMode } from "../../../../../../components/calendar-all-day/calendar-all-day.types";
import type {
  UseDayHeadingsProperties,
  UseDayHeadingsResult,
} from "./use-day-headings.types";

// 🧩 Hook

/**
 * Holds each day's state apart from the all-day row's, and draws the headings that step them.
 */
export function useDayHeadings(
  properties: Readonly<UseDayHeadingsProperties>,
): UseDayHeadingsResult {
  const { allDayMode, layout, onAllDayModeChange, onOpenDay, timeZone } =
    properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { formatDayHeading, formatDayName } = useDayFormat();
  const { setPlaces } = use(CalendarGroupsContext);
  const { toPlace } = useOpenPlaces();
  // The row's own button opens and closes its days' places, so none is named here.
  const { getBarMode, setAll, setBarMode } = usePeriodBands(
    allDayMode,
    NO_PLACES,
    layout,
  );

  // 🏗 Setup

  // 💪 Handlers
  const changeRowMode = useCallback(
    (mode: AllDayMode): void => {
      setAll(mode);
      onAllDayModeChange?.(mode);
    },
    [onAllDayModeChange, setAll],
  );
  const renderDayHeader = useCallback(
    (heading: { day: Date; view: string }) => {
      const isWeek = heading.view === "week";

      const day = formatCalendarDate(heading.day, timeZone);
      // One day is the whole row, so its heading and the row's button share a state.
      const changeMode = isWeek ? setBarMode(day) : changeRowMode;

      // No other heading is the app's.
      return isWeek || heading.view === "day"
        ? createElement(CalendarAllDayControl, {
            className: "w-fit max-w-full",
            label: formatDayHeading(heading.day, timeZone),
            mode: getBarMode(day),
            name: formatDayName(heading.day, timeZone),
            onModeChange: (mode) => {
              setPlaces([toPlace("all-day", day)], mode === "expanded");
              changeMode(mode);
            },
            opening: { current: isWeek ? "week" : "day", day, onOpenDay },
          })
        : undefined;
    },
    [
      changeRowMode,
      formatCalendarDate,
      formatDayHeading,
      formatDayName,
      getBarMode,
      onOpenDay,
      setBarMode,
      setPlaces,
      timeZone,
      toPlace,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { changeRowMode, getDayMode: getBarMode, renderDayHeader };
}
