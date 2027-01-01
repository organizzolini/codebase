import { useMemo } from "react";

import { DAY_LENGTH } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.constants";
import {
  getLayoutDays,
  toDays,
} from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useAttributeIndex } from "../../hooks/use-layout-calendar-groups/hooks/use-attribute-index/use-attribute-index";
import { useLayoutCalendar } from "../../hooks/use-layout-calendar/use-layout-calendar";

import { LayoutCalendarMonth } from "./components/layout-calendar-month/layout-calendar-month";
import { LayoutCalendarWeek } from "./components/layout-calendar-week/layout-calendar-week";
import { LayoutCalendarYear } from "./components/layout-calendar-year/layout-calendar-year";

import type { UseLayoutCalendarProperties } from "../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { UseNearWeeksResult } from "../../hooks/use-near-weeks/use-near-weeks.types";
import type { CalendarLayoutProperties } from "../../layout-calendar.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Scale-resolved calendar layout inputs and group expansion state.
 */
export interface LayoutCalendarFrameProperties extends CalendarLayoutProperties {
  className?: string;
  fields: UseLayoutCalendarProperties["fields"];
  /**
   * The days drawn around the period, their events, and the weeks still to be read.
   */
  near: Pick<UseNearWeeksResult, "days" | "events" | "pending">;
  opening: UseLayoutCalendarProperties["opening"];
}

// 🧩 Component

/**
 * Computes the calendar frame and renders the year, month or week grid.
 */
export function LayoutCalendarFrame(
  properties: Readonly<LayoutCalendarFrameProperties>,
): ReactNode {
  const {
    anchor,
    className,
    fields,
    groupColors,
    layout,
    near,
    onDateChange,
    onNavigationChange,
    onOpenDay,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { createAttributeIndex } = useAttributeIndex();
  const attributes = useMemo(
    () => createAttributeIndex(fields),
    [createAttributeIndex, fields],
  );
  const calendar = useLayoutCalendar({ ...properties, ...near, attributes });

  // 🏗 Setup
  // The app draws the month and the year, each in a grid of its own; the event calendar draws the rest.
  const Grid = {
    "calendar-day": undefined,
    "calendar-month": LayoutCalendarMonth,
    "calendar-week": undefined,
    "calendar-year": LayoutCalendarYear,
  }[layout];

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-testid="layout-calendar-frame"
    >
      {Grid === undefined ? (
        <LayoutCalendarWeek
          calendar={calendar}
          hours={{
            ...near,
            anchorDay: anchor.toISOString().slice(0, DAY_LENGTH),
            compact: properties.compact,
            isDivided: properties.isDivided ?? false,
            isPageScrolling: properties.isPageScrolling,
            isStale: properties.isStale,
            onDayScroll: properties.onDayScroll ?? ((): void => {}),
            onOpenDay,
            period: toDays(getLayoutDays(layout, anchor).visible),
            sort: properties.sort,
            timeZone,
          }}
          onDateChange={onDateChange}
          onNavigationChange={onNavigationChange}
          scale={layout === "calendar-day" ? "day" : "week"}
        />
      ) : (
        <Grid
          anchor={anchor}
          calendar={calendar}
          groupColors={groupColors}
          onDateChange={onDateChange}
          onNavigationChange={onNavigationChange}
          onOpenDay={onOpenDay}
          timeZone={timeZone}
        />
      )}
    </div>
  );
}
