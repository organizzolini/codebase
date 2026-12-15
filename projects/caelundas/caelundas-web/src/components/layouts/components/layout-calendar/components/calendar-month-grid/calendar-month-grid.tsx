import { useMemo } from "react";

import { useCalendarDays } from "../../../../hooks/use-calendar-days/use-calendar-days";
import { useWeekNumber } from "../../hooks/use-week-number/use-week-number";
import { MONTH_CLASS_NAME } from "../layout-calendar-month/layout-calendar-month.constants";

import { CalendarMonthBand } from "./components/calendar-month-band/calendar-month-band";
import { CalendarMonthCell } from "./components/calendar-month-cell/calendar-month-cell";
import { useMonthBands } from "./hooks/use-month-bands/use-month-bands";
import { useMonth } from "./hooks/use-month/use-month";

import type { EventGroupLevelInput } from "../../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../../query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { AllDayMode } from "../calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "../time-label/time-label.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events loaded around the month, and how to group them.
 */
export interface CalendarMonthGridProperties {
  anchor: Date;
  /**
   * The root's classes; the month's own when absent.
   */
  className?: string;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: readonly EventGroupLevelInput[];
  /**
   * The state a bar starts in, until its own button sets it; the groups when absent.
   */
  mode?: AllDayMode | undefined;
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the month: an All month bar, a weekday header, then each week's bar over its day cells.
 */
export function CalendarMonthGrid(
  properties: Readonly<CalendarMonthGridProperties>,
): ReactNode {
  const {
    anchor,
    className = MONTH_CLASS_NAME,
    events,
    groupColors,
    grouping,
    mode = "grouped",
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { getMonthGrid, indexMonthEvents } = useMonth();
  const { getWeekNumber } = useWeekNumber();
  const grid = useMemo(() => getMonthGrid(anchor), [anchor, getMonthGrid]);
  const index = useMemo(
    () => indexMonthEvents(events, grid, timeZone),
    [events, grid, timeZone, indexMonthEvents],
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
        grouping={grouping}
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
              grouping={grouping}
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
                  day={day}
                  events={index.byDay.get(day) ?? []}
                  groupColors={groupColors}
                  grouping={grouping}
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
