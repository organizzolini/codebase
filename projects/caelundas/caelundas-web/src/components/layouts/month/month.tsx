import { useMemo, useState } from "react";

import { formatCalendarDate } from "../../calendar/events-calendar/components/calendar-window/calendar-window.utilities";

import { CalendarMonthBand } from "./components/calendar-month-band/calendar-month-band";
import { CalendarMonthCell } from "./components/calendar-month-cell/calendar-month-cell";
import { CalendarMonthWeekday } from "./components/calendar-month-weekday/calendar-month-weekday";
import { MONTH_CLASS_NAME, WEEKDAY_NAMES } from "./month.constants";
import {
  getDrawnWeekday,
  getMonthGrid,
  getWeekNumber,
  indexMonthEvents,
} from "./month.utilities";

import type { CalendarEventRecord } from "../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { AllDayMode } from "../week/components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "./month.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events loaded around the month, and how to group them.
 */
export interface MonthProperties {
  anchor: Date;
  /**
   * The root's classes; the month's own when absent.
   */
  className?: string;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: EventGrouping;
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
export function Month(properties: Readonly<MonthProperties>): ReactNode {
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
  const grid = useMemo(() => getMonthGrid(anchor), [anchor]);
  const index = useMemo(
    () => indexMonthEvents(events, grid, timeZone),
    [events, grid, timeZone],
  );

  const [barModes, setBarModes] = useState<ReadonlyMap<string, AllDayMode>>(
    new Map(),
  );

  // 🏗 Setup
  const today = formatCalendarDate(new Date(), timeZone);
  const todayWeekday = getDrawnWeekday(grid, today);
  const firstDate = new Date(`${grid.firstDay}T12:00:00.000Z`);
  const monthOptions = { month: "long", timeZone: "UTC" } as const;
  const monthName = firstDate.toLocaleDateString("en-US", monthOptions);
  const title = firstDate.toLocaleDateString("en-US", {
    ...monthOptions,
    year: "numeric",
  });

  // 💪 Handlers
  const getBarMode = (barKey: string): AllDayMode =>
    barModes.get(barKey) ?? mode;
  const setBarMode =
    (barKey: string) =>
    (next: AllDayMode): void => {
      setBarModes((previous) => new Map(previous).set(barKey, next));
    };

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-label={title}
      className={className}
      data-slot="event-calendar-month-view"
      data-testid="month"
      role="grid"
    >
      <div
        className="bg-background/80 sticky top-0 z-20 grid grid-cols-7 border-b backdrop-blur-sm"
        data-slot="event-calendar-month-header"
        role="row"
      >
        {WEEKDAY_NAMES.map((name, weekday) => (
          <CalendarMonthWeekday
            key={name}
            firstDay={grid.firstDay}
            isToday={weekday === todayWeekday}
            name={name}
            onOpenDay={onOpenDay}
            weekday={weekday}
          />
        ))}
      </div>
      <CalendarMonthBand
        day={grid.firstDay}
        events={index.allMonth}
        groupColors={groupColors}
        grouping={grouping}
        kind="month"
        label={monthName}
        mode={getBarMode("month")}
        onModeChange={setBarMode("month")}
        timeZone={timeZone}
      />
      {grid.weeks.map((week) => {
        const sunday = week[0] ?? grid.firstDay;

        return (
          <div
            key={sunday}
            className="flex shrink-0 grow flex-col border-b last:border-b-0"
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
              timeZone={timeZone}
            />
            <div
              className="grid min-h-32 flex-1 grid-cols-7"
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
