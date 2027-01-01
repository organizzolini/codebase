import { use, useMemo, useRef as useReference } from "react";

import { EventCalendarViewContext } from "@codebase/presentation";

import { WEEK_DAYS } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import { CalendarGroupsContext } from "../../layout-calendar.constants";
import { CalendarAllDay } from "../calendar-all-day/calendar-all-day";

import {
  EDGE_LINES,
  PHONE_WEEK_WIDTH,
  STICKY_HEADINGS_CLASS_NAME,
} from "./calendar-hour-grid.constants";
import { CalendarAllWeek } from "./components/calendar-all-week/calendar-all-week";
import { CalendarGridHeadings } from "./components/calendar-grid-headings/calendar-grid-headings";
import { CalendarGridHours } from "./components/calendar-grid-hours/calendar-grid-hours";
import { useGridGeometry } from "./hooks/use-grid-geometry/use-grid-geometry";
import { useGridScroll } from "./hooks/use-grid-scroll/use-grid-scroll";
import { useGridWidth } from "./hooks/use-grid-width/use-grid-width";
import { useHourDays } from "./hooks/use-hour-days/use-hour-days";
import { useLabelPlace } from "./hooks/use-label-place/use-label-place";

import type { SortingFacetInput } from "../../../../../../graphql/generated/operations";
import type { DayOpener } from "../../layout-calendar.types";
import type { GridStyle } from "./calendar-hour-grid.types";
import type { UseHourDaysProperties } from "./hooks/use-hour-days/use-hour-days.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The days to draw, and what scrolling past the period does.
 */
export interface CalendarHourGridProperties extends Omit<
  UseHourDaysProperties,
  "view"
> {
  /**
   * The link's day, as `YYYY-MM-DD`.
   */
  anchorDay: string;
  className?: string;
  compact: boolean;
  /**
   * Whether the page scrolls the hours, which else scroll by themselves.
   */
  isPageScrolling?: boolean | undefined;
  /**
   * Called with the day scrolled to, once it is past the period.
   */
  onDayScroll: (day: string) => void;
  onOpenDay?: DayOpener | undefined;
  /**
   * How much of the week is the period: its seven days, or one.
   */
  scale: "day" | "week";
  sort?: readonly SortingFacetInput[] | undefined;
}

// 🧩 Component

/**
 * Draws the period's hours and those of the weeks around it, each day divided by its groups, under headings that scroll with them.
 */
export function CalendarHourGrid(
  properties: Readonly<CalendarHourGridProperties>,
): ReactNode {
  const {
    anchorDay,
    className,
    compact,
    isDivided,
    isPageScrolling,
    onDayScroll,
    onOpenDay,
    period,
    scale,
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const root = useReference<HTMLDivElement>(null);
  const { fields, groupColors, grouping } = use(CalendarGroupsContext);
  // The events are colored already.
  const view = useMemo(
    () => ({ colorOf: undefined, colors: groupColors, fields, grouping, sort }),
    [fields, groupColors, grouping, sort],
  );
  const isWeek = scale === "week";
  const { days, weeks } = useHourDays({ ...properties, view });
  const { pageWidth, width } = useGridWidth(root);
  const facets = isDivided ? grouping.facets : [];
  const shownWidth = Math.max(
    pageWidth,
    compact && isWeek ? PHONE_WEEK_WIDTH : 0,
  );
  const { geometry } = useGridGeometry({
    days,
    dayWidth: shownWidth / (isWeek ? WEEK_DAYS : 1),
    levels: facets.length,
  });
  const { window } = useGridScroll({
    anchorDay,
    geometry,
    onDayScroll,
    period,
    root,
    width,
  });
  useLabelPlace({ geometry, root, window });

  // 🏗 Setup
  const getEdge = (isLast: boolean): string =>
    isDivided && isLast ? EDGE_LINES.day : EDGE_LINES.column;
  const style: GridStyle = {
    "--ec-hour-height": "4rem",
    "--grid-width": `${String(pageWidth)}px`,
  };
  const part = { days, geometry, getEdge, window };

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={root}
      className={className}
      data-testid="calendar-hour-grid"
      style={style}
    >
      <EventCalendarViewContext value={{ view: scale }}>
        <CalendarAllWeek
          geometry={geometry}
          onOpenDay={onOpenDay}
          period={period}
          timeZone={timeZone}
          weeks={weeks}
          window={window}
        />
        <CalendarGridHeadings
          {...part}
          className={isPageScrolling ? STICKY_HEADINGS_CLASS_NAME : ""}
          current={scale}
          facets={facets}
          onOpenDay={onOpenDay}
        />
        <CalendarAllDay
          {...part}
          onOpenDay={onOpenDay}
          period={period}
          timeZone={timeZone}
        />
        <CalendarGridHours
          {...part}
          isNowWeekly={isWeek && !isDivided}
        />
      </EventCalendarViewContext>
    </div>
  );
}
