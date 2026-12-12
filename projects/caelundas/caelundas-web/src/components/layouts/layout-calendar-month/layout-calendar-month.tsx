import { useMemo, useState } from "react";

import { useMonth } from "../../../hooks/layout/use-month/use-month";
import { useCalendarDays } from "../../../hooks/query-data/use-calendar-days/use-calendar-days";

import { CalendarMonthBand } from "./components/calendar-month-band/calendar-month-band";
import { CalendarMonthCell } from "./components/calendar-month-cell/calendar-month-cell";
import { MONTH_CLASS_NAME } from "./layout-calendar-month.constants";

import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { AllDayMode } from "../layout-calendar-week/components/calendar-all-day/calendar-all-day.types";
import type { DayOpener } from "./layout-calendar-month.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The events loaded around the month, and how to group them.
 */
export interface LayoutCalendarMonthProperties {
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
export function LayoutCalendarMonth(
  properties: Readonly<LayoutCalendarMonthProperties>,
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
  const { getMonthGrid, getWeekNumber, indexMonthEvents } = useMonth();
  const grid = useMemo(() => getMonthGrid(anchor), [anchor, getMonthGrid]);
  const index = useMemo(
    () => indexMonthEvents(events, grid, timeZone),
    [events, grid, timeZone, indexMonthEvents],
  );

  const [barModes, setBarModes] = useState<ReadonlyMap<string, AllDayMode>>(
    new Map(),
  );
  const [allMode, setAllMode] = useState<AllDayMode | undefined>();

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
  const getBarMode = (barKey: string): AllDayMode =>
    barModes.get(barKey) ?? allMode ?? mode;
  const setAll = (next: AllDayMode): void => {
    setAllMode(next);
    setBarModes(new Map());
  };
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
      data-testid="layout-calendar-month"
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
