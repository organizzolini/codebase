import { PENDING_GROUP_COUNT } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";
import { LayoutGroupPlaceholder } from "../../../../../layouts-skeleton/components/layout-group-placeholder/layout-group-placeholder";
import { usePlaceMode } from "../../hooks/use-place-mode/use-place-mode";
import { CalendarOpenGroups } from "../calendar-open-groups/calendar-open-groups";

import {
  ALL_DAY_MAX_HEIGHT,
  ALL_DAY_ROW_CLASS_NAME,
} from "./calendar-all-day.constants";
import { CalendarAllDayControl } from "./components/calendar-all-day-control/calendar-all-day-control";
import { CalendarAllDayIcons } from "./components/calendar-all-day-icons/calendar-all-day-icons";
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
 * Renders the all-day row as Icon pills, Name pills or open Cards, beside its one button; timed events are in the hour grid.
 */
export function CalendarAllDay(
  properties: Readonly<CalendarAllDayProperties>,
): ReactNode {
  const {
    className = ALL_DAY_ROW_CLASS_NAME,
    days,
    groupColors,
    mode,
    onModeChange,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatAllDayLabel } = useAllDay();
  const { columns } = useAllDayColumns({ days, groupColors, timeZone });
  const { changeMode } = usePlaceMode({
    mode,
    onModeChange,
    places: columns.map((column) => column.place),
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
      <div
        className="text-muted-foreground flex w-(--ec-gutter-width,4.5rem) shrink-0 flex-col overflow-hidden border-e px-0.5 py-1.5"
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
        className={`grid min-w-0 flex-1 overflow-y-auto ${ALL_DAY_MAX_HEIGHT}`}
        style={{
          gridTemplateColumns: `repeat(${String(days.length)}, minmax(0, 1fr))`,
        }}
      >
        {columns.map((column) => (
          <div
            key={column.time}
            className="min-w-0 border-e p-1 last:border-e-transparent"
            data-slot="event-calendar-all-day-cell"
          >
            {column.groups === null ? (
              <LayoutGroupPlaceholder
                className="flex min-w-0 flex-wrap gap-1"
                count={PENDING_GROUP_COUNT}
                shape="pill"
              />
            ) : mode === "contracted" ? (
              <CalendarAllDayIcons
                groups={column.groups}
                place={column.place}
                timeZone={timeZone}
              />
            ) : (
              <CalendarOpenGroups
                groups={column.groups}
                place={column.place}
                showTime={false}
                timeZone={timeZone}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
