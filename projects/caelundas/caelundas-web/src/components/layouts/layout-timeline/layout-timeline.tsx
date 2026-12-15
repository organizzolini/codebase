import { Gantt, GanttView } from "@codebase/presentation";

import { useLayoutOpen } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutPaging } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging";
import { useLayoutSync } from "../../../hooks/layouts/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { useLayoutTimelineRows } from "../../../hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-rows/use-layout-timeline-rows";
import { useLayoutTimelineTree } from "../../../hooks/layouts/use-layout-timeline/hooks/use-layout-timeline-tree/use-layout-timeline-tree";
import { useLayoutTimeline } from "../../../hooks/layouts/use-layout-timeline/use-layout-timeline";
import { toTimelineQuery } from "../../../hooks/layouts/use-layout-timeline/use-layout-timeline.utilities";
import { useGroupLevels } from "../../../hooks/query-data/use-group-levels/use-group-levels";
import { LayoutGroupsError } from "../../layout-states/layout-groups-error/layout-groups-error";

import { LayoutTimelineSkeleton } from "./components/layout-timeline-skeleton/layout-timeline-skeleton";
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

import type { EventGroupLevelInput } from "../../../graphql/generated/operations";
import type { TimelineScale } from "../../../hooks/layouts/use-layout-parameters/layout-names.types";
import type { ToolbarNavigation } from "../../../hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.types";
import type { TimelineBar } from "../../events/event-timeline/event-timeline.types";
import type { EventFilterQuery } from "../../querying/query-bar/components/filter-strip/components/event-filter-model/event-filters.types";
import type { PageData } from "../../querying/query-bar/components/query-data/components/data-api/events-api.types";
import type { CalendarEventRecord } from "../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
import type { QuerySortLevel } from "../../querying/query-bar/components/sort-strip/sort-strip.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Events, row grouping, the shown period, and a navigation reporter.
 */
export interface LayoutTimelineProperties {
  anchor: Date;
  className?: string;
  /**
   * Colors an event as the loaded ones are, for the events of the groups it reads; they stay uncolored when absent.
   */
  colorOf?: ((event: CalendarEventRecord) => null | string) | undefined;
  /**
   * Narrows the row names for a phone, leaving the time more room.
   */
  compact?: boolean | undefined;
  /**
   * The events of an ungrouped timeline; a grouped one reads its groups itself.
   */
  events: readonly CalendarEventRecord[];
  /**
   * The filter the timeline's groups and events are read under; none when absent.
   */
  filter?: EventFilterQuery | undefined;
  /**
   * The colors of the groups by tag id, for the rows' names; absent when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The levels the rows nest by.
   */
  grouping: readonly EventGroupLevelInput[];
  /**
   * Called with the new day when the toolbar moves the timeline.
   */
  onDateChange: (date: Date) => void;
  /**
   * Called with how the timeline moves, whenever that changes, for the
   * toolbar that sits above it.
   */
  onNavigationChange: (navigation: ToolbarNavigation) => void;
  /**
   * Called with where the top level of a grouped timeline stands, once it is read.
   */
  onPageChange?: ((page: PageData) => void) | undefined;
  /**
   * The span the timeline shows at once, from a day in columns of minutes
   * to a year in months; a month when absent.
   */
  scale?: TimelineScale;
  /**
   * How the groups and events are ordered; as the API gives them when absent.
   */
  sort?: readonly QuerySortLevel[] | undefined;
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
    colorOf,
    compact = false,
    events,
    filter,
    groupColors,
    grouping,
    onDateChange,
    onNavigationChange,
    onPageChange,
    scale = "month",
    sort,
    timeZone,
  } = properties;

  // 🪝 Hooks
  // The levels are read here, at the top, so the stack of a read stays shallow beneath the timeline.
  const open = useLayoutOpen();
  const query = toTimelineQuery({ anchor, filter, grouping, scale, sort });
  const levels = useGroupLevels(query, open.state.expanded, open.prune);
  useLayoutSync({ levels, onPageChange, open, query });
  useLayoutPaging({ ...levels, open: open.state.expanded });
  const timelineRows = useLayoutTimelineRows({
    colorOf,
    events,
    expanded: open.state.expanded,
    groupColors,
    grouping,
    groups: levels.groups,
  });
  const timeline = useLayoutTimeline({ scale, timelineRows, timeZone });
  const timelineTree = useLayoutTimelineTree({
    compact,
    grouping,
    open,
    resources: timeline.resources,
    rows: timelineRows.rows,
  });

  // 🏗 Setup

  // 💪 Handlers
  const handleRetry = (): void => {
    levels.retry(open.state.expanded);
  };

  // ♻️ Lifecycle

  // 🏁 Early Returns
  // A failed first read shows as the page's error, as a failed load does.
  if (levels.error !== null && levels.groups === null) {
    throw levels.error;
  }

  if (levels.isLoading && timelineRows.shown === null) {
    return (
      <div
        aria-busy="true"
        className={className}
        data-testid="layout-timeline"
      >
        <LayoutTimelineSkeleton />
      </div>
    );
  }

  // 🎨 Markup
  return (
    <div
      ref={timeline.setContainer}
      className={className}
      data-testid="layout-timeline"
      style={timelineTree.style}
    >
      <LayoutGroupsError
        error={levels.error}
        onRetry={handleRetry}
        subject="timeline"
      />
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
