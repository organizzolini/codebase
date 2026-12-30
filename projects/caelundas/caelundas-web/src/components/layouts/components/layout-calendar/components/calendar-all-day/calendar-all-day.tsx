import { useSpanGroups } from "../../hooks/use-span-groups/use-span-groups";

import {
  ALL_DAY_CLASS_NAME,
  ALL_DAY_GUTTER_CLASS_NAME,
  ALL_WEEK_NAME,
} from "./calendar-all-day.constants";
import { CalendarAllDayCell } from "./components/calendar-all-day-cell/calendar-all-day-cell";
import { CalendarAllDayControl } from "./components/calendar-all-day-control/calendar-all-day-control";
import { useAllDayColumns } from "./hooks/use-all-day-columns/use-all-day-columns";
import { useAllDayModes } from "./hooks/use-all-day-modes/use-all-day-modes";
import { useAllDay } from "./hooks/use-all-day/use-all-day";

import type { AllDayMode } from "./calendar-all-day.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The all-day row's days, and how much to show.
 */
export interface CalendarAllDayProperties {
  className?: string;
  days: readonly Date[];
  groupColors: ReadonlyMap<string, string> | undefined;
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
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
    mode,
    onModeChange,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatAllDayLabel, formatAllWeekLabel } = useAllDay();
  const { toSpanGroups } = useSpanGroups({ groupColors, timeZone });
  const { columns, week } = useAllDayColumns({ days, timeZone, toSpanGroups });
  const { changeDaysMode, changeWeekMode, setAll, weekMode } = useAllDayModes({
    columns,
    mode,
    onModeChange,
    week,
  });

  // 🏗 Setup
  const dates = columns.map((column) => column.day);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      aria-busy={columns.some((column) => column.groups === null)}
      className={className}
      data-mode={mode}
      data-testid="calendar-all-day"
    >
      {week === null ? null : (
        <div
          aria-label={ALL_WEEK_NAME}
          className="flex min-h-9 min-w-0 border-b"
          data-mode={weekMode}
          role="group"
        >
          <div className={`${ALL_DAY_GUTTER_CLASS_NAME} py-1.5`}>
            <CalendarAllDayControl
              className="w-full"
              label={formatAllWeekLabel(dates)}
              mode={weekMode}
              onModeChange={changeWeekMode}
              onSetAll={setAll}
            />
          </div>
          <CalendarAllDayCell
            className="min-w-0 flex-1 overflow-y-auto p-1"
            groups={week.groups}
            mode={weekMode}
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
          <CalendarAllDayControl
            className="w-full"
            label={formatAllDayLabel(dates)}
            mode={mode}
            onModeChange={changeDaysMode}
            onSetAll={week === null ? undefined : setAll}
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
                mode={mode}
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
