import { useMemo } from "react";

import { useMonthGrid } from "../../../../../hooks/grid/use-month-grid/use-month-grid";
import { formatCalendarDate } from "../calendar-window/calendar-window.utilities";

import { NOTHING, WEEKDAY_NAMES } from "./calendar-month.constants";
import { CalendarMonthBand } from "./components/calendar-month-band/calendar-month-band";
import { CalendarMonthCell } from "./components/calendar-month-cell/calendar-month-cell";
import { CalendarMonthWeekday } from "./components/calendar-month-weekday/calendar-month-weekday";

import type { EventGrouping } from "../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { AllDayMode } from "../calendar-grid/components/calendar-all-day/calendar-all-day.types";
import type { CalendarEventRecord } from "../calendar-loader/calendar-records.types";
import type { DayOpener } from "./calendar-month.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events loaded around the month, and how to group them.
 */
export interface CalendarMonthProperties {
  anchor: Date;
  className?: string;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: EventGrouping;
  /**
   * The state every bar of the month shares with the all-day row; the groups when absent.
   */
  mode?: AllDayMode | undefined;
  onModeChange?: ((mode: AllDayMode) => void) | undefined;
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the month: an All month bar, a weekday header, then each week's bar over its day cells.
 */
export function CalendarMonth(
  properties: Readonly<CalendarMonthProperties>,
): ReactNode {
  const {
    anchor,
    className,
    events,
    groupColors,
    grouping,
    mode = "grouped",
    onModeChange = NOTHING,
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { getMonthGrid, indexMonthEvents } = useMonthGrid();
  const grid = useMemo(() => getMonthGrid(anchor), [getMonthGrid, anchor]);
  const index = useMemo(
    () => indexMonthEvents(events, grid, timeZone),
    [indexMonthEvents, events, grid, timeZone],
  );

  // 🏗 Setup
  const today = formatCalendarDate(new Date(), timeZone);
  const title = new Date(`${grid.firstDay}T12:00:00.000Z`).toLocaleDateString(
    "en-US",
    { month: "long", timeZone: "UTC", year: "numeric" },
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={title}
      className={`flex min-h-0 flex-1 flex-col overflow-auto border-t ${className ?? ""}`}
      data-slot="event-calendar-month-view"
      data-testid="calendar-month"
      role="grid"
    >
      <div className="bg-background/80 sticky top-0 z-20 backdrop-blur-sm">
        <CalendarMonthBand
          day={grid.firstDay}
          events={index.allMonth}
          groupColors={groupColors}
          grouping={grouping}
          label="All month"
          mode={mode}
          onModeChange={onModeChange}
          timeZone={timeZone}
        />
        <div
          className="grid grid-cols-7 border-b"
          data-slot="event-calendar-month-header"
          role="row"
        >
          {WEEKDAY_NAMES.map((name, weekday) => (
            <CalendarMonthWeekday
              key={name}
              firstDay={grid.firstDay}
              name={name}
              onOpenDay={onOpenDay}
              weekday={weekday}
            />
          ))}
        </div>
      </div>
      {grid.weeks.map((week) => (
        <div
          key={week[0]}
          className="flex min-h-32 flex-1 basis-0 flex-col border-b last:border-b-0"
          data-slot="event-calendar-month-week"
        >
          <CalendarMonthBand
            day={week[0] ?? grid.firstDay}
            events={index.byWeek.get(week[0] ?? "") ?? []}
            groupColors={groupColors}
            grouping={grouping}
            label="All week"
            mode={mode}
            onModeChange={onModeChange}
            timeZone={timeZone}
          />
          <div
            className="grid min-h-0 flex-1 grid-cols-7"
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
      ))}
    </div>
  );
}
