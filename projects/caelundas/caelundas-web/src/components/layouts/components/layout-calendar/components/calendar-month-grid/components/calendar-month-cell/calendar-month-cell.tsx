import { use, useMemo } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useEventFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { CalendarOpenGroups } from "../../../calendar-open-groups/calendar-open-groups";
import { toPlacedGroups } from "../../../calendar-open-groups/calendar-open-groups.utilities";
import {
  DAY_PILL_CLASS_NAME,
  MONTH_CELL_CLASS_NAME,
  MONTH_GROUP_CAP,
} from "../../../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";
import { TimeLabel } from "../../../time-label/time-label";
import { toCellView } from "../../calendar-month-grid.utilities";

import type { BandedGroups } from "../../../../layout-calendar.types";
import type { DayOpener } from "../../../time-label/time-label.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * One day of the month: its groups and whether it is today.
 */
export interface CalendarMonthCellProperties {
  /**
   * The events a week or month bar draws, by group, which the cell leaves out of its groups.
   */
  banded: BandedGroups;
  className?: string;
  day: string;
  groupColors: ReadonlyMap<string, string> | undefined;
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
    banded,
    className = MONTH_CELL_CLASS_NAME,
    day,
    groupColors,
    isOutside,
    isToday,
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatDayHeading } = useEventFormat();
  const {
    colorOf,
    expanded,
    failed,
    groups: loaded,
  } = use(CalendarGroupsContext);
  const groups = useMemo(
    () =>
      toPlacedGroups(
        loaded ?? [],
        toCellView(day, {
          banded,
          colorOf,
          colors: groupColors,
          expanded,
          failed,
          timeZone,
        }),
      ),
    [banded, colorOf, day, expanded, failed, groupColors, loaded, timeZone],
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
            label={`Open the week of ${day}`}
            level="month"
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
            className="w-80"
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
