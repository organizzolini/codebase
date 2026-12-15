import { use, useEffect, useMemo, useRef as useReference } from "react";

import { useAllDay } from "../../../../../hooks/layout-calendar/use-layout-calendar-fitting-count/hooks/use-all-day/use-all-day";
import { useCalendarDays } from "../../../../../hooks/query-data/use-calendar-days/use-calendar-days";
import { toKeyedGroups } from "../../../../querying/query-bar/components/group-strip/components/event-group-tree/event-group-tree.utilities";
import { CalendarGroupsContext } from "../../layout-calendar.constants";
import { listGroupIds } from "../../layout-calendar.utilities";
import { CalendarOpenGroups } from "../calendar-open-groups/calendar-open-groups";

import { CalendarAllDayControl } from "./calendar-all-day-control";
import { CalendarAllDayIcons } from "./calendar-all-day-icons";
import { ALL_DAY_MAX_HEIGHT } from "./calendar-all-day.constants";

import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
    className,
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
  const { colorOf, expanded, fields, grouping, open } = use(
    CalendarGroupsContext,
  );
  const before = useReference<null | ReadonlySet<string>>(null);
  const latest = useReference(expanded);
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

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    latest.current = expanded;
  });

  // Entering the expanded state opens every group, as the link then holds them; leaving it opens what was open before.
  useEffect(() => {
    if (mode === "expanded") {
      before.current ??= latest.current;
      open(columns.flatMap((column) => listGroupIds(column.groups)));
    } else if (before.current !== null) {
      open([], before.current);
      before.current = null;
    }
  }, [before, columns, latest, mode, open]);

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
            {mode === "contracted" ? (
              <CalendarAllDayIcons
                day={column.day}
                groups={column.groups}
                timeZone={timeZone}
              />
            ) : (
              <CalendarOpenGroups
                day={column.day}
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
