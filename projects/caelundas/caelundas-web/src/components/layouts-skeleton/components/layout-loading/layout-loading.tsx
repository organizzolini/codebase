import { useMemo } from "react";

import {
  Gantt,
  EventCalendar as ReuiEventCalendar,
} from "@codebase/presentation";

import { useCalendarDays } from "../../../calendar-page/components/index-calendar/hooks/use-calendar-days/use-calendar-days";
import { WeekNavigation } from "../../../layouts/components/layout-calendar/components/layout-calendar-frame/components/week-navigation/week-navigation";
import { TimelineNavigation } from "../../../layouts/components/layout-sections/components/layout-timeline/components/timeline-navigation/timeline-navigation";
import { TIMELINE_GANTT_PROPS } from "../../../layouts/components/layout-sections/components/layout-timeline/layout-timeline.constants";
import { useLayoutNames } from "../../hooks/use-index-parts/hooks/use-layout-names/use-layout-names";
import { REDUCED_MOTION } from "../layout-skeleton/layout-skeleton.constants";
import { SkeletonBody } from "../skeleton-body/skeleton-body";

import { RangeNavigation } from "./components/range-navigation/range-navigation";
import { YearNavigation } from "./components/year-navigation/year-navigation";

import type { UseRangeNavigationOptions } from "../../../layouts/hooks/use-range-navigation/use-range-navigation.types";
import type {
  LayoutName,
  TimelineScale,
} from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * The layout loading, its days, and what moves them.
 */
export interface LayoutLoadingProperties extends Omit<
  UseRangeNavigationOptions,
  "maximumDays"
> {
  className?: string;
  /** Whether the page scrolls, not the layout. */
  isPageScrolling?: boolean;
  layout: LayoutName;
  onDateChange: (date: Date) => void;
  scale: TimelineScale;
}

// 🧩 Component

/**
 * Renders the skeleton of a layout whose events load, under a toolbar that moves its days as the layout's own will.
 */
export function LayoutLoading(
  properties: Readonly<LayoutLoadingProperties>,
): ReactNode {
  const {
    anchor,
    className,
    isPageScrolling,
    lastDay,
    layout,
    onDateChange,
    onNavigationChange,
    onRangeChange,
    scale,
    timeZone,
  } = properties;

  // 🪝 Hooks
  const { formatCalendarDate } = useCalendarDays();
  const { toEventCalendarView } = useLayoutNames();
  const days = useMemo(
    () => ({
      anchor,
      scale,
      today: formatCalendarDate(new Date(), timeZone),
    }),
    [anchor, formatCalendarDate, scale, timeZone],
  );

  // 🏗 Setup
  const period = { date: anchor, onDateChange, timeZone };
  const view =
    layout === "calendar-day" ||
    layout === "calendar-month" ||
    layout === "calendar-week"
      ? toEventCalendarView(layout)
      : undefined;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      className={className}
      data-contained={isPageScrolling ? undefined : ""}
      data-testid="layout-loading"
    >
      <div
        aria-label="Loading events"
        className={`flex h-full min-h-0 flex-col overflow-hidden ${REDUCED_MOTION}`}
        role="status"
      >
        <span className="sr-only">Loading events</span>
        <SkeletonBody
          days={days}
          layout={layout}
        />
      </div>
      {/* The vendored calendar and Gantt title and step their own periods, so each is mounted, empty, to do it. */}
      <div hidden>
        {layout === "timeline" ? (
          <Gantt
            {...TIMELINE_GANTT_PROPS}
            {...period}
            events={[]}
            resources={[]}
            scale={scale}
          >
            <TimelineNavigation onNavigationChange={onNavigationChange} />
          </Gantt>
        ) : layout === "calendar-year" ? (
          <YearNavigation
            anchor={anchor}
            onDateChange={onDateChange}
            onNavigationChange={onNavigationChange}
          />
        ) : view === undefined ? (
          <RangeNavigation
            anchor={anchor}
            lastDay={lastDay}
            onNavigationChange={onNavigationChange}
            onRangeChange={onRangeChange}
            timeZone={timeZone}
          />
        ) : (
          <ReuiEventCalendar
            {...period}
            events={[]}
            view={view}
            views={[view]}
          >
            <WeekNavigation onNavigationChange={onNavigationChange} />
          </ReuiEventCalendar>
        )}
      </div>
    </div>
  );
}
