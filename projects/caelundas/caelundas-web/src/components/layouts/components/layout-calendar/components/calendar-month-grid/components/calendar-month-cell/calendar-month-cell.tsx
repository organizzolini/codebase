import { use, useMemo } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useDayFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-day-format/use-day-format";
import { usePlaceOpening } from "../../../../hooks/use-place-opening/use-place-opening";
import { useSpanGroups } from "../../../../hooks/use-span-groups/use-span-groups";
import { CalendarGroupsContext } from "../../../../layout-calendar.constants";
import { CalendarPeriodButton } from "../../../calendar-all-day/components/calendar-period-button/calendar-period-button";
import { CalendarOpenGroups } from "../../../calendar-open-groups/calendar-open-groups";
import {
  MONTH_CELL_CLASS_NAME,
  MONTH_GROUP_CAP,
} from "../../../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";

import { CalendarDayName } from "./components/calendar-day-name/calendar-day-name";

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
 * Renders a day cell: its date, a button opening and closing its groups, over those groups, which open in place, placeholders until counted.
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
  const { formatDayName } = useDayFormat();
  const { toCellGroups } = useSpanGroups({ groupColors, timeZone });
  const { icons } = use(CalendarGroupsContext);
  const { groups, hidden, shown } = useMemo(() => {
    const cellGroups = toCellGroups(day, week);
    // Icons are small enough to all show.
    const cap = icons ? Infinity : MONTH_GROUP_CAP;

    return {
      groups: cellGroups,
      hidden: cellGroups?.slice(cap) ?? [],
      shown: cellGroups?.slice(0, cap) ?? null,
    };
  }, [day, icons, week, toCellGroups]);
  const { isOpen, toggle } = usePlaceOpening([{ groups, place: day }]);

  // 🏗 Setup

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
      <CalendarPeriodButton
        className="max-md:[&_button]:px-1 max-md:[&_svg]:hidden max-[22rem]:[&_button]:px-0 max-w-full self-end"
        isCurrent={isToday}
        isOpen={isOpen}
        label={formatDayName(new Date(`${day}T12:00:00.000Z`), "UTC")}
        onToggle={toggle}
        target={{ current: "month", day, onOpenDay }}
      >
        <CalendarDayName day={day} />
      </CalendarPeriodButton>
      <CalendarOpenGroups
        groups={shown}
        place={day}
        timeZone={timeZone}
      />
      {hidden.length > 0 ? (
        <Popover>
          <PopoverTrigger
            render={
              <button
                className="bg-muted text-foreground w-full cursor-pointer rounded-md border px-2 py-0.5 text-start text-xs"
                type="button"
              />
            }
          >
            +{hidden.length} more groups
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="max-h-(--available-height) w-80 overflow-y-auto"
          >
            <CalendarOpenGroups
              groups={hidden}
              place={day}
              timeZone={timeZone}
            />
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}
