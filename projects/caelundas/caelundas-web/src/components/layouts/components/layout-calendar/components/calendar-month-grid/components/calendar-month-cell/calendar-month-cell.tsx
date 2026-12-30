import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@codebase/presentation";

import { useEventFormat } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-event-format/use-event-format";
import { usePlaceMode } from "../../../../hooks/use-place-mode/use-place-mode";
import { CalendarAllDayControl } from "../../../calendar-all-day/components/calendar-all-day-control/calendar-all-day-control";
import { CalendarAllDayIcons } from "../../../calendar-all-day/components/calendar-all-day-icons/calendar-all-day-icons";
import { CalendarOpenGroups } from "../../../calendar-open-groups/calendar-open-groups";
import {
  MONTH_CELL_CLASS_NAME,
  MONTH_GROUP_CAP,
} from "../../../layout-calendar-frame/components/layout-calendar-month/layout-calendar-month.constants";
import { useCellGroups } from "../../hooks/use-cell-groups/use-cell-groups";

import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type { DayOpener } from "../../../../layout-calendar.types";
import type { AllDayMode } from "../../../calendar-all-day/calendar-all-day.types";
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
  /**
   * How much of its groups shows: icons, names, or open cards.
   */
  mode: AllDayMode;
  onModeChange: (mode: AllDayMode) => void;
  onOpenDay?: DayOpener | undefined;
  /**
   * Sets every bar and day to a state, from the button's menu.
   */
  onSetAll?: ((mode: AllDayMode) => void) | undefined;
  timeZone: string;
  /**
   * The day's week, whose events through all of it its bar draws.
   */
  week: EventSpan;
}

// 🧩 Component

/**
 * Renders a day cell: its date, a button stepping how its groups show, over those groups, which open in place.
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
    mode,
    onModeChange,
    onOpenDay,
    onSetAll,
    timeZone,
    week,
  } = properties;

  // 🪝 Hooks
  const { formatDayHeading, formatDayName } = useEventFormat();
  const { groups } = useCellGroups({
    groupColors,
    leftOut: week,
    period: day,
    timeZone,
  });
  const { changeMode } = usePlaceMode({
    mode,
    onModeChange,
    places: groups.length === 0 ? [] : [day],
  });

  // 🏗 Setup
  // The icons keep their own "+N".
  const hidden = mode === "contracted" ? 0 : groups.length - MONTH_GROUP_CAP;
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
        label={formatDayHeading(date, "UTC")}
        mode={mode}
        name={formatDayName(date, "UTC")}
        onModeChange={changeMode}
        onSetAll={onSetAll}
        opening={{ current: "month", day, onOpenDay }}
      />
      {mode === "contracted" ? (
        <CalendarAllDayIcons
          groups={groups}
          place={day}
          timeZone={timeZone}
        />
      ) : (
        <CalendarOpenGroups
          groups={groups.slice(0, MONTH_GROUP_CAP)}
          place={day}
          timeZone={timeZone}
        />
      )}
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
