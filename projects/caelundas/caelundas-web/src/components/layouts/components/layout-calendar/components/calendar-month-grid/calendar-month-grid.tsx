import { use, useMemo } from "react";

import { useCalendarDays } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { toKeyedGroups } from "../../hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities";
import { useWeekNumber } from "../../hooks/use-week-number/use-week-number";
import { CalendarGroupsContext } from "../../layout-calendar.constants";
import {
  MONTH_CLASS_NAME,
  NO_BANDED,
} from "../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";

import { toBandedGroups } from "./calendar-month-grid.utilities";
import { CalendarMonthBand } from "./components/calendar-month-band/calendar-month-band";
import { CalendarMonthCell } from "./components/calendar-month-cell/calendar-month-cell";
import { useMonthBands } from "./hooks/use-month-bands/use-month-bands";
import { useMonth } from "./hooks/use-month/use-month";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";
import type { BandedGroups } from "../../layout-calendar.types";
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
  /**
   * The events that run through a whole week or more, which the bars draw.
   */
  spanning: readonly CalendarEventRecord[];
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
    spanning,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { getMonthGrid, indexMonthEvents } = useMonth();
  const { getWeekNumber } = useWeekNumber();
  const { fields, grouping } = use(CalendarGroupsContext);
  const grid = useMemo(() => getMonthGrid(anchor), [anchor, getMonthGrid]);
  const index = useMemo(
    () => indexMonthEvents(spanning, grid, timeZone),
    [grid, indexMonthEvents, spanning, timeZone],
  );
  const { getBarMode, setAll, setBarMode } = useMonthBands(
    mode,
    grid.firstDay,
    index.byWeek,
  );

  // 🏗 Setup
  const today = formatCalendarDate(new Date(), timeZone);
  const firstDate = new Date(`${grid.firstDay}T12:00:00.000Z`);
  const monthOptions = { month: "long", timeZone: "UTC" } as const;
  const monthName = firstDate.toLocaleDateString("en-US", monthOptions);
  const title = firstDate.toLocaleDateString("en-US", {
    ...monthOptions,
    year: "numeric",
  });
  // What the month's and a week's bars draw is left out of that week's cells alone: another week may hold part of it.
  const banded = useMemo(() => {
    const byWeek = new Map<string, BandedGroups>();

    for (const [sunday = ""] of grid.weeks) {
      byWeek.set(
        sunday,
        toBandedGroups(
          toKeyedGroups(
            [...index.allMonth, ...(index.byWeek.get(sunday) ?? [])],
            { colorOf: undefined, colors: undefined, fields, grouping },
          ),
        ),
      );
    }

    return byWeek;
  }, [fields, grid, grouping, index]);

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
                  banded={banded.get(sunday) ?? NO_BANDED}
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
