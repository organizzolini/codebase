import { use, useMemo } from "react";

import { useMonthBands } from "../../../../../../../hooks/layout-calendar/use-month-bands/use-month-bands";
import { useMonth } from "../../../../../../../hooks/layout-calendar/use-month/use-month";
import { useWeekNumber } from "../../../../../../../hooks/layout-calendar/use-week-number/use-week-number";
import { useCalendarDays } from "../../../../../../../hooks/query-data/use-calendar-days/use-calendar-days";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { listLoadedEvents } from "../../../../layout-calendar.utilities";
import { MONTH_CLASS_NAME } from "../../layout-calendar-month.constants";
import { CalendarMonthBand } from "../calendar-month-band/calendar-month-band";
import { CalendarMonthCell } from "../calendar-month-cell/calendar-month-cell";

import type { DayOpener } from "../../../../../../time-labels/time-label/time-label.types";
import type { AllDayMode } from "../../../calendar-all-day/calendar-all-day.types";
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
 * Renders the month: an All month bar, a weekday header, then each week's bar over its day cells. The bars draw the loaded events that run through a whole week or month, and the cells the groups with events on each day.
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
  const { getMonthGrid, indexMonthEvents } = useMonth();
  const { getWeekNumber } = useWeekNumber();
  const { groups } = use(CalendarGroupsContext);
  const grid = useMemo(() => getMonthGrid(anchor), [anchor, getMonthGrid]);
  const index = useMemo(
    () => indexMonthEvents(listLoadedEvents(groups ?? []), grid, timeZone),
    [grid, groups, indexMonthEvents, timeZone],
  );
  const { getBarMode, setAll, setBarMode } = useMonthBands(mode);

  // 🏗 Setup
  const today = formatCalendarDate(new Date(), timeZone);
  const firstDate = new Date(`${grid.firstDay}T12:00:00.000Z`);
  const monthOptions = { month: "long", timeZone: "UTC" } as const;
  const monthName = firstDate.toLocaleDateString("en-US", monthOptions);
  const title = firstDate.toLocaleDateString("en-US", {
    ...monthOptions,
    year: "numeric",
  });
  // The events a bar draws are left out of the cells, which count them still.
  const banded = useMemo(
    () =>
      new Set(
        [...index.allMonth, ...[...index.byWeek.values()].flat()].map(
          ({ id }) => id,
        ),
      ),
    [index],
  );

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
      <CalendarMonthBand
        day={grid.firstDay}
        events={index.allMonth}
        groupColors={groupColors}
        kind="month"
        label={monthName}
        mode={getBarMode("month")}
        onModeChange={setBarMode("month")}
        onSetAll={setAll}
        timeZone={timeZone}
      />
      {grid.weeks.map((week) => {
        const sunday = week[0] ?? grid.firstDay;

        return (
          <div
            key={sunday}
            className="flex flex-1 flex-col border-b last:border-b-0"
            data-slot="event-calendar-month-week"
          >
            <CalendarMonthBand
              day={sunday}
              events={index.byWeek.get(sunday) ?? []}
              groupColors={groupColors}
              kind="week"
              label={`Week ${String(getWeekNumber(sunday))}`}
              mode={getBarMode(sunday)}
              onModeChange={setBarMode(sunday)}
              onSetAll={setAll}
              timeZone={timeZone}
            />
            <div
              className="grid min-h-24 flex-1 grid-cols-7 grid-rows-[minmax(0,1fr)]"
              data-slot="event-calendar-month-row"
              role="row"
            >
              {week.map((day) => (
                <CalendarMonthCell
                  key={day}
                  banded={banded}
                  day={day}
                  groupColors={groupColors}
                  isOutside={day < grid.firstDay || day > grid.lastDay}
                  isToday={day === today}
                  onOpenDay={onOpenDay}
                  timeZone={timeZone}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
