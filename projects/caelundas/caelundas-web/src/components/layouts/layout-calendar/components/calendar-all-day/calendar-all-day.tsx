import { use, useMemo } from "react";

import { useAllDay } from "../../../../../hooks/layout-calendar/use-all-day/use-all-day";
import { useCalendarDays } from "../../../../../hooks/query-data/use-calendar-days/use-calendar-days";
import { useCalendarGroups } from "../../../../../hooks/query-data/use-calendar-groups/use-calendar-groups";
import { CellGroupOrderingContext } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.constants";
import { CalendarOpenGroups } from "../../../../querying/query-bar/components/query-data/components/data-groups/components/calendar-open-groups/calendar-open-groups";

import { CalendarAllDayControl } from "./calendar-all-day-control";
import { CalendarAllDayIcons } from "./calendar-all-day-icons";
import { ALL_DAY_MAX_HEIGHT } from "./calendar-all-day.constants";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { CalendarEventGroup } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
  grouping: readonly EventGroupLevelInput[];
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  segments: readonly EventCalendarSegment<CalendarEventRecord>[];
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the all-day row as Icon pills, Name pills or open Cards, beside its one button.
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
  const { formatCalendarDate } = useCalendarDays();
  const { groupCalendarEvents } = useCalendarGroups();
  const { formatAllDayLabel, getAllDayRecords } = useAllDay();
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
    getAllDayRecords,
    groupCalendarEvents,
    formatCalendarDate,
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
          label={formatAllDayLabel(columns.map((column) => column.day))}
          mode={mode}
          onModeChange={onModeChange}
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
