import { Gantt, GanttView } from "@codebase/presentation";

import { useLayoutTimelineRows } from "../../../hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-rows/use-layout-timeline-rows";
import { useLayoutTimelineTree } from "../../../hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/use-layout-timeline-tree";
import { useLayoutTimeline } from "../../../hooks/layouts/use-layout-timeline/use-layout-timeline";

import { TimelineNavigation } from "./components/timeline-navigation/timeline-navigation";
import {
  DAY_VIEW_CLASS,
  GANTT_SURFACE_CLASS_NAMES,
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
import type { CalendarNavigation } from "../../../hooks/layouts/use-calendar-navigation/use-calendar-navigation.types";
import type { TimelineScale } from "../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { TimelineBar } from "../../events/event-timeline/event-timeline.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
  const timelineRows = useLayoutTimelineRows({
    events,
    facets,
    groupColors,
    grouping,
    groupOrder,
  });
  const timeline = useLayoutTimeline({ scale, timelineRows, timeZone });
  const timelineTree = useLayoutTimelineTree({
    compact,
    grouping,
    resources: timeline.resources,
    rows: timelineRows.rows,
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
      style={timelineTree.style}
    >
      <Gantt<TimelineBar>
        {...TIMELINE_GANTT_PROPS}
        className={`h-full ${LANE_ROWS} ${GANTT_SURFACE_CLASS_NAMES.ganttHeaders} ${GANTT_SURFACE_CLASS_NAMES.ganttScrollbars} ${GANTT_SURFACE_CLASS_NAMES.ganttTreePills} ${TREE_PANE_FIT}`}
        columns={timelineRows.columns}
        {...timelineTree.groups}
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
        treePanel={timelineTree.panel}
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
