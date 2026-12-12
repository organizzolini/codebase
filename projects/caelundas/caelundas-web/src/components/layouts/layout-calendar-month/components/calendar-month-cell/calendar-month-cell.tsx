import { use, useMemo } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useCalendarFormat } from "../../../../../hooks/query-data/use-calendar-format/use-calendar-format";
import { useCalendarGroups } from "../../../../../hooks/query-data/use-calendar-groups/use-calendar-groups";
import { EventOverflowList } from "../../../../events/event-overflow-list/event-overflow-list";
import { CellGroupOrderingContext } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.constants";
import { CalendarOpenGroups } from "../../../../querying/query-bar/components/query-data/components/data-groups/components/calendar-open-groups/calendar-open-groups";
import { CalendarDayLink } from "../../../layouts/components/calendar-day-link/calendar-day-link";
import {
  DAY_PILL_CLASS_NAME,
  MONTH_GROUP_CAP,
} from "../../layout-calendar-month.constants";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { DayOpener } from "../../layout-calendar-month.types";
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
  grouping: readonly EventGroupLevelInput[];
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
      className={`${DAY_PILL_CLASS_NAME} ${isToday ? "bg-primary text-primary-foreground border-transparent" : ""}`}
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
      className={`${className} ${isOutside ? "opacity-60" : ""} flex min-h-0 min-w-0 flex-col gap-0.5 overflow-y-auto border-e p-1 last:border-e-transparent`}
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
            <EventOverflowList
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
