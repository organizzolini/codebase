import { useMemo } from "react";

import { getMonthGrid } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { useWeekNumber } from "../../hooks/use-week-number/use-week-number";
import { MONTH_CLASS_NAME } from "../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";

import { toGridSpan, toWeekSpan } from "./calendar-month-grid.utilities";
import { CalendarMonthCell } from "./components/calendar-month-cell/calendar-month-cell";
import { CalendarPeriodBand } from "./components/calendar-period-band/calendar-period-band";
import { useBarPlaces } from "./hooks/use-bar-places/use-bar-places";
import { usePeriodBands } from "./hooks/use-period-bands/use-period-bands";

import type { DayOpener } from "../../layout-calendar.types";
import type { AllDayMode } from "../calendar-all-day/calendar-all-day.types";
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
    () => grid.weeks.map((dates) => ({ dates, span: toWeekSpan(dates) })),
    [grid],
  );
  const { places } = useBarPlaces(month, weeks);
  const bars = usePeriodBands(mode, places);
  // The dates start in Name whatever the link's state, which is the bars'.
  const days = usePeriodBands("grouped", grid.weeks.flat());

  // 🏗 Setup
  const today = formatCalendarDate(new Date(), timeZone);
  const firstDate = new Date(`${grid.firstDay}T12:00:00.000Z`);
  const monthOptions = { month: "long", timeZone: "UTC" } as const;
  const monthName = firstDate.toLocaleDateString("en-US", monthOptions);
  const title = firstDate.toLocaleDateString("en-US", {
    ...monthOptions,
    year: "numeric",
  });
  const setAll = (next: AllDayMode): void => {
    bars.setAll(next);
    days.setAll(next);
  };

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
        mode={bars.getBarMode("month")}
        onModeChange={bars.setBarMode("month")}
        onSetAll={setAll}
        opening={{ current: "month", day: grid.firstDay, onOpenDay }}
        span={month}
        timeZone={timeZone}
      />
      {weeks.map(({ dates, span }) => {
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
              mode={bars.getBarMode(sunday)}
              onModeChange={bars.setBarMode(sunday)}
              onSetAll={setAll}
              opening={{
                current: "month",
                // The week's first day of this month, so a year's first week opens its own year.
                day: dates.find((day) => day >= grid.firstDay) ?? sunday,
                onOpenDay,
              }}
              span={span}
              timeZone={timeZone}
            />
            <div
              className="grid min-h-24 flex-1 grid-cols-7 grid-rows-[minmax(0,1fr)]"
              data-slot="event-calendar-month-row"
              role="row"
            >
              {dates.map((day) => (
                <CalendarMonthCell
                  key={day}
                  day={day}
                  groupColors={groupColors}
                  isOutside={day < grid.firstDay || day > grid.lastDay}
                  isToday={day === today}
                  mode={days.getBarMode(day)}
                  onModeChange={days.setBarMode(day)}
                  onOpenDay={onOpenDay}
                  onSetAll={setAll}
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
