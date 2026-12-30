import { use } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useDayFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-day-format/use-day-format";
import { usePlaceOpening } from "../../../../hooks/use-place-opening/use-place-opening";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { CalendarAllDayControl } from "../../../calendar-all-day/components/calendar-all-day-control/calendar-all-day-control";
import { CalendarOpenGroups } from "../../../calendar-open-groups/calendar-open-groups";
import {
  MONTH_CELL_CLASS_NAME,
  MONTH_GROUP_CAP,
} from "../../../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";
import { useCellGroups } from "../../hooks/use-cell-groups/use-cell-groups";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type { DayOpener } from "../../../../layout-calendar.types";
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
 * Renders a day cell: its date, a button opening and closing its groups, over those groups, which open in place.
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
  const { formatDayHeading, formatDayName } = useDayFormat();
  const { groups } = useCellGroups({
    groupColors,
    leftOut: week,
    period: day,
    timeZone,
  });
  const { isOpen, toggle } = usePlaceOpening([{ groups, place: day }]);
  const { icons } = use(CalendarGroupsContext);

  // 🏗 Setup
  // Icons are small enough to all show.
  const cap = icons ? groups.length : MONTH_GROUP_CAP;
  const hidden = groups.length - cap;
  const date = new Date(`${day}T12:00:00.000Z`);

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
      <CalendarAllDayControl
        className="max-md:[&_svg]:hidden max-w-full self-end"
        isCurrent={isToday}
        isOpen={isOpen}
        label={formatDayHeading(date, "UTC")}
        name={formatDayName(date, "UTC")}
        onToggle={toggle}
        opening={{ current: "month", day, onOpenDay }}
      />
      <CalendarOpenGroups
        groups={groups.slice(0, cap)}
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
              groups={groups.slice(cap)}
              place={day}
              timeZone={timeZone}
            />
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}
