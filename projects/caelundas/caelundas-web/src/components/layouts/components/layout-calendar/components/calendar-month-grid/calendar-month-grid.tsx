import { useMemo } from "react";

import { toPlace } from "../../../../../calendar-page/components/index-calendar/components/calendar-providers/hooks/use-open-query/open-places.utilities";
import { getMonthGrid } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useWeekNumber } from "../../hooks/use-week-number/use-week-number";
import { MONTH_CLASS_NAME } from "../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";

import { toGridSpan, toWeekSpan } from "./calendar-month-grid.utilities";
import { CalendarMonthCell } from "./components/calendar-month-cell/calendar-month-cell";
import { CalendarPeriodBand } from "./components/calendar-period-band/calendar-period-band";
import { usePeriodBands } from "./hooks/use-period-bands/use-period-bands";

import type { AllDayMode } from "../calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../time-label/time-label.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The month to draw, and what colors its groups.
 */
export interface CalendarMonthGridProperties {
  anchor: Date;
  /**
   * The root's classes; the month's own when absent.
   */
  className?: string;
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * The state a bar starts in, until its own button sets it; the groups when absent.
   */
  mode?: AllDayMode | undefined;
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the month: an All month bar, a weekday header, then each week's bar over its day cells, which draw that day's groups.
 */
export function CalendarMonthGrid(
  properties: Readonly<CalendarMonthGridProperties>,
): ReactNode {
  const {
    anchor,
    className = MONTH_CLASS_NAME,
    groupColors,
    mode = "grouped",
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { getWeekNumber } = useWeekNumber();
  const grid = useMemo(() => getMonthGrid(anchor), [anchor]);
  const month = useMemo(() => toGridSpan(grid), [grid]);
  const weeks = useMemo(
    () => grid.weeks.map((days) => ({ days, span: toWeekSpan(days) })),
    [grid],
  );
  const places = useMemo(
    () => [
      toPlace("month", month.first),
      ...weeks.map(({ span }) => toPlace("week", span.first)),
    ],
    [month, weeks],
  );
  const { getBarMode, setAll, setBarMode } = usePeriodBands(mode, places);

  // 🏗 Setup
  const today = formatCalendarDate(new Date(), timeZone);
  const firstDate = new Date(`${grid.firstDay}T12:00:00.000Z`);
  const monthOptions = { month: "long", timeZone: "UTC" } as const;
  const monthName = firstDate.toLocaleDateString("en-US", monthOptions);
  const title = firstDate.toLocaleDateString("en-US", {
    ...monthOptions,
    year: "numeric",
  });
  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={title}
      className={className}
      data-slot="event-calendar-month-view"
      data-testid="calendar-month-grid"
      role="grid"
    >
      <CalendarPeriodBand
        groupColors={groupColors}
        kind="month"
        label={monthName}
        mode={getBarMode("month")}
        onModeChange={setBarMode("month")}
        onSetAll={setAll}
        span={month}
        timeZone={timeZone}
      />
      {weeks.map(({ days, span }) => {
        const sunday = span.first;

        return (
          <div
            key={sunday}
            className="flex flex-1 flex-col border-b last:border-b-0"
            data-slot="event-calendar-month-week"
          >
            <CalendarPeriodBand
              groupColors={groupColors}
              kind="week"
              label={`Week ${String(getWeekNumber(sunday))}`}
              leftOut={month}
              mode={getBarMode(sunday)}
              onModeChange={setBarMode(sunday)}
              onSetAll={setAll}
              span={span}
              timeZone={timeZone}
            />
            <div
              className="grid min-h-24 flex-1 grid-cols-7 grid-rows-[minmax(0,1fr)]"
              data-slot="event-calendar-month-row"
              role="row"
            >
              {days.map((day) => (
                <CalendarMonthCell
                  key={day}
                  day={day}
                  groupColors={groupColors}
                  isOutside={day < grid.firstDay || day > grid.lastDay}
                  isToday={day === today}
                  onOpenDay={onOpenDay}
                  timeZone={timeZone}
                  week={span}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
