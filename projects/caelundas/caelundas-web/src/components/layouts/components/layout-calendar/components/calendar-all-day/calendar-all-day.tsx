import { usePlaceMode } from "../../hooks/use-place-mode/use-place-mode";
import { useBandGroups } from "../calendar-month-grid/components/calendar-period-band/hooks/use-band-groups/use-band-groups";

import {
  ALL_DAY_CLASS_NAME,
  ALL_DAY_GUTTER_CLASS_NAME,
  ALL_WEEK_NAME,
} from "./calendar-all-day.constants";
import { CalendarAllDayCell } from "./components/calendar-all-day-cell/calendar-all-day-cell";
import { CalendarAllDayControl } from "./components/calendar-all-day-control/calendar-all-day-control";
import { useAllDayColumns } from "./hooks/use-all-day-columns/use-all-day-columns";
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
 * Renders the all-day row beside its one button, under a row of what runs through the whole week.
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
  const { formatAllDayLabel } = useAllDay();
  const { toBandGroups } = useBandGroups({ groupColors, timeZone });
  const { columns, week } = useAllDayColumns({ days, timeZone, toBandGroups });
  const { changeMode } = usePlaceMode({
    mode,
    onModeChange,
    // A week still to be read has nothing to open.
    places: [...(week?.groups ? [week] : []), ...columns].map(
      ({ place }) => place,
    ),
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-mode={mode}
      data-testid="calendar-all-day"
    >
      {week === null ? null : (
        <div
          aria-label={ALL_WEEK_NAME}
          className="flex min-h-9 min-w-0 border-b"
          role="group"
        >
          <div className={`${ALL_DAY_GUTTER_CLASS_NAME} py-1`}>
            <span className="flex h-6 items-center justify-center text-xs whitespace-nowrap">
              {ALL_WEEK_NAME}
            </span>
          </div>
          <CalendarAllDayCell
            className="min-w-0 flex-1 overflow-y-auto p-1"
            groups={week.groups}
            mode={mode}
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
            label={formatAllDayLabel(columns.map((column) => column.day))}
            mode={mode}
            onModeChange={changeMode}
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
