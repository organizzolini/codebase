import { use, useMemo } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useEventFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { CalendarOpenGroups } from "../../../calendar-open-groups/calendar-open-groups";
import { usePlacedGroups } from "../../../calendar-open-groups/hooks/use-placed-groups/use-placed-groups";
import {
  DAY_PILL_CLASS_NAME,
  MONTH_CELL_CLASS_NAME,
  MONTH_GROUP_CAP,
} from "../../../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";
import { TimeLabel } from "../../../time-label/time-label";
import { useGridViews } from "../../hooks/use-grid-views/use-grid-views";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type { DayOpener } from "../../../time-label/time-label.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One day of the month: its groups and whether it is today.
 */
export interface CalendarMonthCellProperties {
  className?: string;
  day: string;
  groupColors: ReadonlyMap<string, string> | undefined;
  isOutside: boolean;
  isToday: boolean;
  onOpenDay?: DayOpener | undefined;
  timeZone: string;
  /**
   * The day's week, whose events through all of it its bar draws.
   */
  week: EventSpan;
}

// 🧩 Component

/**
 * Renders a day cell: its number, which alone opens its week, and its events as groups that open in place.
 */
export function CalendarMonthCell(
  properties: Readonly<CalendarMonthCellProperties>,
): ReactNode {
  const {
    className = MONTH_CELL_CLASS_NAME,
    day,
    groupColors,
    isOutside,
    isToday,
    onOpenDay,
    timeZone,
    week,
  } = properties;

  // 🪝 Hooks
  const { formatDayHeading } = useEventFormat();
  const {
    colorOf,
    expanded,
    failed,
    groups: loaded,
    spans,
  } = use(CalendarGroupsContext);
  const { toCellView } = useGridViews();
  const { toPlacedGroups } = usePlacedGroups();
  const groups = useMemo(
    () =>
      toPlacedGroups(
        loaded ?? [],
        toCellView(day, {
          colorOf,
          colors: groupColors,
          expanded,
          failed,
          leftOut: week,
          spans,
          timeZone,
        }),
      ),
    [
      colorOf,
      day,
      expanded,
      failed,
      groupColors,
      loaded,
      spans,
      timeZone,
      week,
      toCellView,
      toPlacedGroups,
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
      className={className}
      data-day={day}
      data-outside={isOutside || undefined}
      data-testid="calendar-month-cell"
      data-today={isToday || undefined}
      role="gridcell"
    >
      <div className="flex justify-end">
        {onOpenDay === undefined ? (
          number
        ) : (
          <TimeLabel
            day={day}
            level="month"
            label={`Open the week of ${day}`}
            opener={onOpenDay}
          >
            {number}
          </TimeLabel>
        )}
      </div>
      <CalendarOpenGroups
        groups={groups.slice(0, MONTH_GROUP_CAP)}
        place={day}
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
            className="max-h-(--available-height) w-80 overflow-y-auto"
          >
            <CalendarOpenGroups
              groups={groups.slice(MONTH_GROUP_CAP)}
              place={day}
              timeZone={timeZone}
            />
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}
