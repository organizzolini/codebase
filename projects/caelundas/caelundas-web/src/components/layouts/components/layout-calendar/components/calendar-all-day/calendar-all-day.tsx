import { usePlaceOpening } from "../../hooks/use-place-opening/use-place-opening";
import { useSpanGroups } from "../../hooks/use-span-groups/use-span-groups";

import {
  ALL_DAY_CLASS_NAME,
  ALL_DAY_GUTTER_CLASS_NAME,
  ALL_WEEK_NAME,
} from "./calendar-all-day.constants";
import { CalendarAllDayCell } from "./components/calendar-all-day-cell/calendar-all-day-cell";
import { CalendarPeriodButton } from "./components/calendar-period-button/calendar-period-button";
import { useAllDayColumns } from "./hooks/use-all-day-columns/use-all-day-columns";
import { useAllDay } from "./hooks/use-all-day/use-all-day";

import type { DayOpener } from "../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The all-day row's days, and what colors their groups.
 */
export interface CalendarAllDayProperties {
  className?: string;
  days: readonly Date[];
  groupColors: ReadonlyMap<string, string> | undefined;
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the all-day row under a row of what runs through the whole week, each beside its own button.
 */
export function CalendarAllDay(
  properties: Readonly<CalendarAllDayProperties>,
): ReactNode {
  const {
    className = ALL_DAY_CLASS_NAME,
    days,
    groupColors,
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatAllDayLabel, formatAllWeekLabel } = useAllDay();
  const { toSpanGroups } = useSpanGroups({ groupColors, timeZone });
  const { columns, week } = useAllDayColumns({ days, timeZone, toSpanGroups });
  const allDays = usePlaceOpening(columns);
  const allWeek = usePlaceOpening(week === null ? [] : [week]);

  // 🏗 Setup
  const dates = columns.map((column) => column.day);
  const target = {
    current: days.length > 1 ? "week" : "day",
    day: dates[0] ?? "",
    onOpenDay,
  } as const;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-busy={columns.some((column) => column.groups === null)}
      className={className}
      data-testid="calendar-all-day"
    >
      {week === null ? null : (
        <div
          aria-label={ALL_WEEK_NAME}
          className="flex min-h-9 min-w-0 border-b"
          role="group"
        >
          <div className={`${ALL_DAY_GUTTER_CLASS_NAME} py-1.5`}>
            <CalendarPeriodButton
              className="w-full"
              isOpen={allWeek.isOpen}
              label={formatAllWeekLabel(dates)}
              onToggle={allWeek.toggle}
              target={target}
            />
          </div>
          <CalendarAllDayCell
            className="min-w-0 flex-1 overflow-y-auto p-1"
            groups={week.groups}
            place={week.place}
            timeZone={timeZone}
          />
        </div>
      )}
      <div className="flex min-h-9 min-w-0">
        <div
          className={`${ALL_DAY_GUTTER_CLASS_NAME} py-1.5`}
          data-testid="calendar-all-day-gutter"
        >
          <CalendarPeriodButton
            className="w-full"
            isOpen={allDays.isOpen}
            label={formatAllDayLabel(dates)}
            onToggle={allDays.toggle}
            target={target}
          />
        </div>
        <div
          className="grid min-w-0 flex-1 overflow-y-auto"
          style={{
            gridTemplateColumns: `repeat(${String(days.length)}, minmax(0, 1fr))`,
          }}
        >
          {columns.map((column) => (
            <div
              key={column.day}
              className="min-w-0 border-e p-1 last:border-e-transparent"
              data-slot="event-calendar-all-day-cell"
            >
              <CalendarAllDayCell
                className="contents"
                groups={column.groups}
                place={column.place}
                timeZone={timeZone}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
