import { use, useMemo } from "react";

import { toPlace } from "../../../../../index-calendar/components/layout-groups-provider/hooks/use-open-query/open-places.utilities";
import { useCalendarDays } from "../../../../hooks/use-calendar-days/use-calendar-days";
import { toKeyedGroups } from "../../hooks/use-layout-calendar-groups/use-layout-calendar-groups.utilities";
import { usePlaceMode } from "../../hooks/use-place-mode/use-place-mode";
import { CalendarGroupsContext } from "../../layout-calendar.constants";

import {
  ALL_DAY_MAX_HEIGHT,
  ALL_DAY_ROW_CLASS_NAME,
} from "./calendar-all-day.constants";
import { CalendarAllDayControl } from "./components/calendar-all-day-control/calendar-all-day-control";
import { CalendarAllDayIcons } from "./components/calendar-all-day-icons/calendar-all-day-icons";
import { CalendarOpenGroups } from "./components/calendar-open-groups/calendar-open-groups";
import { useAllDay } from "./hooks/use-all-day/use-all-day";

import type { CalendarEventRecord } from "../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
import type { AllDayColumn, AllDayMode } from "./calendar-all-day.types";
import type { EventCalendarSegment } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The all-day row's days, their events, and how much to show.
 */
export interface CalendarAllDayProperties {
  className?: string;
  days: readonly Date[];
  groupColors: ReadonlyMap<string, string> | undefined;
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  segments: readonly EventCalendarSegment<CalendarEventRecord>[];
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
    segments,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { formatAllDayLabel, getAllDayRecords } = useAllDay();
  const { colorOf, fields, grouping } = use(CalendarGroupsContext);
  const columns = useMemo(() => {
    const byDay = getAllDayRecords(segments);
    const built: AllDayColumn[] = [];

    // A loop rather than a mapping callback keeps the call stack shallow.
    for (const day of days) {
      const formatted = formatCalendarDate(day, timeZone);

      built.push({
        day: formatted,
        groups: toKeyedGroups(byDay.get(day.getTime()) ?? [], {
          colorOf,
          colors: groupColors,
          fields,
          grouping,
        }),
        place: toPlace("all-day", formatted),
        time: day.getTime(),
      });
    }

    return built;
  }, [
    colorOf,
    days,
    fields,
    formatCalendarDate,
    getAllDayRecords,
    groupColors,
    grouping,
    segments,
    timeZone,
  ]);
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
            {mode === "contracted" ? (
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
