import { toSunday } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { usePlaceOpening } from "../../../../hooks/use-place-opening/use-place-opening";
import { ALL_WEEK_NAME } from "../../../calendar-all-day/calendar-all-day.constants";
import { CalendarAllDayCell } from "../../../calendar-all-day/components/calendar-all-day-cell/calendar-all-day-cell";
import { CalendarPeriodButton } from "../../../calendar-all-day/components/calendar-period-button/calendar-period-button";
import { useAllDay } from "../../../calendar-all-day/hooks/use-all-day/use-all-day";
import { CalendarGridRow } from "../calendar-grid-row/calendar-grid-row";

import type { DrawnPlace } from "../../../../hooks/use-place-opening/use-place-opening.types";
import type { DayOpener } from "../../../../layout-calendar.types";
import type { CalendarGridPartProperties } from "../../calendar-hour-grid.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The weeks drawn, and where each is.
 */
export interface CalendarAllWeekProperties extends Pick<
  CalendarGridPartProperties,
  "geometry" | "window"
> {
  className?: string;
  onOpenDay?: DayOpener | undefined;
  /**
   * The first and last day shown, in the week the button opens.
   */
  period: readonly [string, string];
  timeZone: string;
  /**
   * What runs through each whole week.
   */
  weeks: readonly DrawnPlace[];
}

// 🧩 Component

/**
 * Renders the row of what runs through each whole week, beside its button; none when nothing does.
 */
export function CalendarAllWeek(
  properties: Readonly<CalendarAllWeekProperties>,
): ReactNode {
  const {
    className = "flex min-w-0 flex-col",
    geometry,
    onOpenDay,
    period: [first, last],
    timeZone,
    weeks,
    window,
  } = properties;

  // 🪝 Hooks
  const { formatAllWeekLabel } = useAllDay();
  const sunday = toSunday(first);
  const week = weeks[geometry.weeks.findIndex(({ id }) => id === sunday)];
  const { isOpen, toggle } = usePlaceOpening(week === undefined ? [] : [week]);

  // 🏗 Setup
  // A neighbor's are in no day's cell, so its row shows before it is scrolled to.
  const hasWeekly =
    week?.groups === null || weeks.some(({ groups }) => groups?.length);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="calendar-all-week"
    >
      {hasWeekly ? (
        <CalendarGridRow
          className="flex max-h-[20vh] min-h-9 min-w-0 border-t"
          gutter={
            <CalendarPeriodButton
              className="w-full py-1.5"
              isOpen={isOpen}
              label={formatAllWeekLabel([first])}
              onToggle={toggle}
              target={{
                current: first === last ? "day" : "week",
                day: first,
                onOpenDay,
              }}
            />
          }
          label={ALL_WEEK_NAME}
          spans={geometry.weeks}
          width={geometry.width}
          window={window}
        >
          {(index) => (
            <CalendarAllDayCell
              className="sticky start-0 max-h-[20vh] w-(--grid-width) max-w-full overflow-y-auto p-1"
              groups={weeks[index]?.groups ?? null}
              place={weeks[index]?.place ?? ""}
              timeZone={timeZone}
            />
          )}
        </CalendarGridRow>
      ) : null}
    </div>
  );
}
