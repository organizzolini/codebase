import { use, useMemo } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useCalendarFormat } from "../../../../../hooks/calendar/use-calendar-format/use-calendar-format";
import { useCalendarGroups } from "../../../../../hooks/calendar/use-calendar-groups/use-calendar-groups";
import { CalendarDayLink } from "../../../../calendar/events-calendar/components/calendar-day-link/calendar-day-link";
import { CellGroupOrderingContext } from "../../../../calendar/events-calendar/components/calendar-groups/calendar-groups.constants";
import { CalendarOpenGroups } from "../../../../calendar/events-calendar/components/calendar-groups/components/calendar-open-groups/calendar-open-groups";
import { CalendarOverflowList } from "../../../../events/calendar-overflow-list/calendar-overflow-list";
import { DAY_CHIP_CLASS_NAME, MONTH_GROUP_CAP } from "../../month.constants";

import type { CalendarEventRecord } from "../../../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { EventGrouping } from "../../../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { DayOpener } from "../../month.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One day of the month: its events and whether it is today.
 */
export interface CalendarMonthCellProperties {
  className?: string;
  day: string;
  events: readonly CalendarEventRecord[];
  groupColors: ReadonlyMap<string, string> | undefined;
  grouping: EventGrouping;
  isOutside: boolean;
  isToday: boolean;
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders a day cell: its number, which alone opens its week, and its events as groups that open in place.
 */
export function CalendarMonthCell(
  properties: Readonly<CalendarMonthCellProperties>,
): ReactNode {
  const {
    className = "",
    day,
    events,
    groupColors,
    grouping,
    isOutside,
    isToday,
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatDayHeading } = useCalendarFormat();
  const { groupCalendarEvents } = useCalendarGroups();
  const { aggregates, isSorted, roots } = use(CellGroupOrderingContext);
  const groups = useMemo(
    () =>
      groupCalendarEvents(events, {
        aggregates,
        colors: groupColors,
        grouping,
        isSorted,
        roots,
      }),
    [
      aggregates,
      events,
      groupColors,
      grouping,
      isSorted,
      roots,
      groupCalendarEvents,
    ],
  );

  // 🏗 Setup
  const hidden = groups.length - MONTH_GROUP_CAP;
  const number = (
    <span
      className={`${DAY_CHIP_CLASS_NAME} ${isToday ? "bg-primary text-primary-foreground border-transparent" : ""}`}
      data-slot="event-calendar-month-day-number"
    >
      {formatDayHeading(new Date(`${day}T12:00:00.000Z`), "UTC")}
    </span>
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={`${className} ${isOutside ? "opacity-60" : ""} flex min-w-0 flex-col gap-0.5 border-e p-1 last:border-e-transparent`}
      data-day={day}
      data-testid="calendar-month-cell"
      data-today={isToday || undefined}
      role="gridcell"
    >
      <div className="flex justify-end">
        {onOpenDay === undefined ? (
          number
        ) : (
          <CalendarDayLink
            day={day}
            label={`Open the week of ${day}`}
            level="month"
            onOpen={() => {
              onOpenDay("week", day);
            }}
            onOpenDay={onOpenDay}
          >
            {number}
          </CalendarDayLink>
        )}
      </div>
      <CalendarOpenGroups
        day={day}
        groupColors={groupColors}
        grouping={grouping}
        groups={groups.slice(0, MONTH_GROUP_CAP)}
        timeZone={timeZone}
      />
      {hidden > 0 ? (
        <Popover>
          <PopoverTrigger
            render={
              <button
                className="bg-muted text-foreground w-full cursor-pointer rounded-md border px-2 py-0.5 text-start text-xs"
                type="button"
              />
            }
          >
            +{hidden} more groups
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="w-80"
          >
            <CalendarOverflowList
              day={day}
              events={events}
              timeZone={timeZone}
            />
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}
