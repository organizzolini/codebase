import { use, useMemo } from "react";

import { CalendarOpenGroups } from "../../../calendar-group-chip/components/calendar-open-groups/calendar-open-groups";
import { CalendarGroupSortContext } from "../../../calendar-groups/calendar-groups.constants";
import { groupCalendarEvents } from "../../../calendar-groups/calendar-groups.utilities";
import { formatCalendarDate } from "../../../calendar-window/calendar-window.utilities";

import { CalendarAllDayControl } from "./calendar-all-day-control";
import { CalendarAllDayIcons } from "./calendar-all-day-icons";
import { ALL_DAY_MAX_HEIGHT } from "./calendar-all-day.constants";
import { getAllDayRecords } from "./calendar-all-day.utilities";

import type { EventGrouping } from "../../../../../../calendar-query/calendar-group-strip/components/event-group-model/event-groups.types";
import type { CalendarEventGroup } from "../../../calendar-groups/calendar-groups.types";
import type { CalendarEventRecord } from "../../../calendar-loader/calendar-records.types";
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
 * Renders the all-day row: each day's events as the Icon row of chips, the Name chips, or the Card state with every group open, beside a gutter of its label and control.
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
  const { ranks, roots, sorts } = use(CalendarGroupSortContext);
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
          colors: groupColors,
          grouping,
          ranks,
          roots,
          sorts,
        }),
        time: day.getTime(),
      });
    }

    return built;
  }, [days, groupColors, grouping, ranks, segments, roots, sorts, timeZone]);

  // 🏗 Setup
  const isContracted = mode === "contracted";

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={`flex min-h-16 min-w-0 flex-1 ${className ?? ""}`}
      data-mode={mode}
      data-testid="calendar-all-day"
    >
      <div
        className="text-muted-foreground flex w-(--ec-gutter-width,4.5rem) shrink-0 flex-col gap-1 overflow-hidden border-e px-0.5 py-1.5"
        data-testid="calendar-all-day-gutter"
      >
        <span className="bg-background text-foreground block h-6 truncate rounded-md border px-1 text-center text-xs leading-[1.375rem] whitespace-nowrap">
          All day
        </span>
        <CalendarAllDayControl
          className="w-full"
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
            className="min-w-0 border-e p-1 last:border-e-0"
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
