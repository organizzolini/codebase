import { use, useMemo } from "react";

import { CellGroupOrderingContext } from "../../../../calendar/events-calendar/components/calendar-groups/calendar-groups.constants";
import { groupCalendarEvents } from "../../../../calendar/events-calendar/components/calendar-groups/calendar-groups.utilities";
import { CalendarOpenGroups } from "../../../../calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-open-groups";
import { formatCalendarDate } from "../../../../calendar/events-calendar/components/calendar-window/calendar-window.utilities";

import { CalendarAllDayControl } from "./calendar-all-day-control";
import { CalendarAllDayIcons } from "./calendar-all-day-icons";
import { ALL_DAY_MAX_HEIGHT } from "./calendar-all-day.constants";
import {
  formatSpanLabel,
  getAllDayRecords,
} from "./calendar-all-day.utilities";

import type { CalendarEventGroup } from "../../../../calendar/events-calendar/components/calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { AllDayMode } from "./calendar-all-day.types";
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
  grouping: EventGrouping;
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  segments: readonly EventCalendarSegment<CalendarEventRecord>[];
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the all-day row as Icon chips, Name chips or open Cards, beside its one button.
 */
export function CalendarAllDay(
  properties: Readonly<CalendarAllDayProperties>,
): ReactNode {
  const {
    className,
    days,
    groupColors,
    grouping,
    mode,
    onModeChange,
    segments,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { aggregates, isSorted, roots } = use(CellGroupOrderingContext);
  const columns = useMemo(() => {
    const byDay = getAllDayRecords(segments);
    const built: {
      day: string;
      groups: CalendarEventGroup[];
      time: number;
    }[] = [];

    // A loop rather than a mapping callback keeps the call stack shallow.
    for (const day of days) {
      built.push({
        day: formatCalendarDate(day, timeZone),
        groups: groupCalendarEvents(byDay.get(day.getTime()) ?? [], {
          aggregates,
          colors: groupColors,
          grouping,
          isSorted,
          roots,
        }),
        time: day.getTime(),
      });
    }

    return built;
  }, [
    aggregates,
    days,
    groupColors,
    grouping,
    isSorted,
    segments,
    roots,
    timeZone,
  ]);

  // 🏗 Setup
  const isContracted = mode === "contracted";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={`flex min-h-9 min-w-0 flex-1 ${className ?? ""}`}
      data-mode={mode}
      data-testid="calendar-all-day"
    >
      <div
        className="text-muted-foreground flex w-(--ec-gutter-width,4.5rem) shrink-0 flex-col overflow-hidden border-e px-0.5 py-1.5"
        data-testid="calendar-all-day-gutter"
      >
        <CalendarAllDayControl
          className="w-full"
          label={
            columns.length === 0
              ? undefined
              : formatSpanLabel(
                  columns[0]?.day ?? "",
                  columns.at(-1)?.day ?? "",
                )
          }
          mode={mode}
          onModeChange={onModeChange}
          stacked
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
            {isContracted ? (
              <CalendarAllDayIcons
                day={column.day}
                groupColors={groupColors}
                grouping={grouping}
                groups={column.groups}
                timeZone={timeZone}
              />
            ) : (
              <CalendarOpenGroups
                key={mode}
                allOpen={mode === "expanded"}
                day={column.day}
                groupColors={groupColors}
                grouping={grouping}
                groups={column.groups}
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
