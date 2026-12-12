import { Gantt, GanttView } from "@codebase/presentation";

import { useLayoutTimeline } from "../../../hooks/layout-timeline/use-layout-timeline/use-layout-timeline";
import { VENDORED_SURFACE_CLASS_NAMES } from "../layouts/calendar-surfaces.constants";

import { TimelineNavigation } from "./components/timeline-navigation/timeline-navigation";
import {
  DAY_VIEW_CLASS,
  LANE_ROWS,
  QUIET_VIEW_CLASS,
  renderBar,
  renderBarCard,
  renderBarMenu,
  TIMELINE_GANTT_PROPS,
  TREE_PANE_FIT,
} from "./layout-timeline.constants";

import type {
  EventGroupLevelInput,
  FacetFieldsFragment,
} from "../../../graphql/generated/operations";
import type { CalendarNavigation } from "../../../hooks/calendar/use-calendar-navigation/use-calendar-navigation.types";
import type { TimelineScale } from "../../../hooks/layout/use-layout-parameters/layout-names.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { TimelineBar } from "./layout-timeline.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Events, row grouping, the shown period, and a navigation reporter.
 */
export interface LayoutTimelineProperties {
  anchor: Date;
  className?: string;
  /**
   * Narrows the row names for a phone, leaving the time more room.
   */
  compact?: boolean | undefined;
  events: readonly CalendarEventRecord[];
  /**
   * The tag roots the data has, which name the rows.
   */
  facets: readonly FacetFieldsFragment[];
  /**
   * The colors of the groups by tag id, for the rows' names; absent when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The levels the rows nest by, which the events' `groups` were read for.
   */
  grouping: readonly EventGroupLevelInput[];
  /**
   * The order the API gave the groups under the sort; as built when absent.
   */
  groupOrder?: null | readonly GroupOrder[] | undefined;
  /**
   * Called with the new day when the toolbar moves the timeline.
   */
  onDateChange: (date: Date) => void;
  /**
   * Called with how the timeline moves, whenever that changes, for the
   * toolbar that sits above it.
   */
  onNavigationChange: (navigation: CalendarNavigation) => void;
  /**
   * The span the timeline shows at once, from a day in columns of minutes
   * to a year in months; a month when absent.
   */
  scale?: TimelineScale;
  timeZone: string;
}

// 🧩 Component

/**
 * Renders the events as a Gantt timeline: a row per group, instants as circles, spans as true-length bars, and clustered markers.
 */
export function LayoutTimeline(
  properties: Readonly<LayoutTimelineProperties>,
): ReactNode {
  const {
    anchor,
    className,
    compact = false,
    events,
    facets,
    groupColors,
    grouping,
    groupOrder,
    onDateChange,
    onNavigationChange,
    scale = "month",
    timeZone,
  } = properties;

  // 🪝 Hooks
  const timeline = useLayoutTimeline({
    compact,
    events,
    facets,
    groupColors,
    grouping,
    groupOrder,
    scale,
    timeZone,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={timeline.setContainer}
      className={className}
      data-testid="layout-timeline"
      style={timeline.treeStyle}
    >
      <Gantt<TimelineBar>
        {...TIMELINE_GANTT_PROPS}
        className={`h-full ${LANE_ROWS} ${VENDORED_SURFACE_CLASS_NAMES.ganttHeaders} ${VENDORED_SURFACE_CLASS_NAMES.ganttScrollbars} ${VENDORED_SURFACE_CLASS_NAMES.ganttTreePills} ${TREE_PANE_FIT}`}
        columns={timeline.columns}
        {...timeline.groups}
        date={anchor}
        events={timeline.shownBars}
        onDateChange={onDateChange}
        onEventClick={timeline.handleEventClick}
        onZoomChange={timeline.handleZoomChange}
        renderEvent={renderBar}
        renderEventMenu={renderBarMenu}
        renderEventTooltip={renderBarCard}
        resources={timeline.resources}
        scale={scale}
        timeZone={timeZone}
        treePanel={timeline.treePanel}
        zoom={timeline.zoom}
        zoomRange={timeline.zoomRange}
      >
        <TimelineNavigation onNavigationChange={onNavigationChange} />
        <GanttView
          className={scale === "day" ? DAY_VIEW_CLASS : QUIET_VIEW_CLASS}
        />
      </Gantt>
      {timeline.dialog}
    </div>
  );
}
