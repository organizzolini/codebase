import { useMemo } from "react";

import {
  type DateRangeNavigation,
  Gantt,
  GanttView,
} from "@codebase/presentation";

import { LayoutGroupsError } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/components/layout-groups-error/layout-groups-error";
import { useGroupFacets } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/use-group-facets";
import { useLayoutOpen } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-open/use-layout-open";
import { useLayoutPaging } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-paging/use-layout-paging";
import { useLayoutSync } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-layout-group-expansion/hooks/use-layout-sync/use-layout-sync";
import { formatCalendarDate } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { LayoutTimelineSkeleton } from "../../../../../layouts-skeleton/components/layout-timeline-skeleton/layout-timeline-skeleton";

import { TimelineDateMenu } from "./components/timeline-date-menu/timeline-date-menu";
import { TimelineNavigation } from "./components/timeline-navigation/timeline-navigation";
import { TimelinePeriodRow } from "./components/timeline-period-row/timeline-period-row";
import { useLayoutTimelineRows } from "./hooks/use-layout-timeline-rows/use-layout-timeline-rows";
import { useLayoutTimelineTree } from "./hooks/use-layout-timeline-tree/use-layout-timeline-tree";
import { useLayoutTimeline } from "./hooks/use-layout-timeline/use-layout-timeline";
import {
  GANTT_SURFACE_CLASS_NAMES,
  LANE_ROWS,
  renderBar,
  renderBarCard,
  renderBarMenu,
  TIMELINE_GANTT_PROPS,
  TREE_PANE_FIT,
  VIEW_CLASSES,
} from "./layout-timeline.constants";

import type {
  CalendarEventRecord,
  FacetsGrouping,
} from "../../../../../calendar-frame/events-api.types";
import type { GroupTree } from "../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type { TimelineScale } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { DayOpener } from "../../../layout-calendar/layout-calendar.types";
import type { TimelineBar } from "./components/event-timeline/event-timeline.types";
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
   * The events of an ungrouped timeline; a grouped one draws its groups.
   */
  events: readonly CalendarEventRecord[];
  /**
   * The colors of the groups by attribute id, for the rows' names; absent when colors are off.
   */
  groupColors?: ReadonlyMap<string, string> | undefined;
  /**
   * The facets the rows nest by.
   */
  grouping: FacetsGrouping;
  /**
   * Called with the new day when the toolbar moves the timeline.
   */
  onDateChange: (date: Date) => void;
  /**
   * Called with how the timeline moves, whenever that changes, for the
   * toolbar that sits above it.
   */
  onNavigationChange: (navigation: DateRangeNavigation) => void;
  /**
   * Shows the period of a day, from a date's menu.
   */
  onOpenDay?: DayOpener | undefined;
  /**
   * The span the timeline shows at once, from a day in columns of minutes
   * to a year in months; a month when absent.
   */
  scale?: TimelineScale;
  timeZone: string;
  /**
   * The groups the load read for the grouped timeline; none before it lands, and without a grouping.
   */
  tree: GroupTree | null;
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
    groupColors,
    grouping,
    onDateChange,
    onNavigationChange,
    onOpenDay,
    scale = "month",
    timeZone,
    tree,
  } = properties;

  // 🪝 Hooks
  const days = useMemo(
    () => ({
      anchor,
      scale,
      today: formatCalendarDate(new Date(), timeZone),
    }),
    [anchor, scale, timeZone],
  );
  // The loader read the tree; only the facets a group opens are read here, at the top, so the stack of a read stays shallow beneath the timeline.
  const open = useLayoutOpen();
  const facets = useGroupFacets(tree, open.read, open.prune);
  useLayoutSync({ facets, open, query: tree?.query });
  useLayoutPaging({ ...facets, open: open.read });
  const timelineRows = useLayoutTimelineRows({
    colorOf,
    events,
    expanded: open.state.expanded,
    failed: facets.failed,
    groupColors,
    grouping,
    groups: facets.groups,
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
  // ♻️ Lifecycle

  // 🏁 Early Returns
  // A grouped layout is loading, its days known, until the load's tree lands.
  if (grouping.facets.length > 0 && tree === null) {
    return (
      <div
        aria-busy="true"
        className={className}
        data-testid="layout-timeline"
      >
        <LayoutTimelineSkeleton days={days} />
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
        error={facets.error}
        onRetry={facets.retry}
        subject="timeline"
      />
      <Gantt<TimelineBar>
        {...TIMELINE_GANTT_PROPS}
        className={`min-h-0 flex-1 [&_[data-slot=gantt-timeline-pane]]:h-auto ${LANE_ROWS} ${GANTT_SURFACE_CLASS_NAMES.ganttBars} ${GANTT_SURFACE_CLASS_NAMES.ganttHeaders} ${GANTT_SURFACE_CLASS_NAMES.ganttScrollbars} ${GANTT_SURFACE_CLASS_NAMES.ganttTreePills} ${TREE_PANE_FIT}`}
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
        <TimelineDateMenu
          current={scale}
          onOpenDay={onOpenDay}
          timeZone={timeZone}
        >
          <GanttView className={VIEW_CLASSES[scale]} />
          <TimelinePeriodRow
            scale={scale}
            timeZone={timeZone}
          />
        </TimelineDateMenu>
      </Gantt>
      {timeline.dialog}
    </div>
  );
}
