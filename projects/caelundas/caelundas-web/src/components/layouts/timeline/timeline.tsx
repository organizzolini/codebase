import { useEffect, useMemo, useState } from "react";

import { Gantt, GanttView } from "@codebase/presentation";

import { useBarDialog } from "../../../hooks/layout/use-timeline-tree/hooks/use-bar-dialog/use-bar-dialog";
import { useTimelineGroups } from "../../../hooks/layout/use-timeline-tree/hooks/use-timeline-groups/use-timeline-groups";
import { useTimelineTree } from "../../../hooks/layout/use-timeline-tree/use-timeline-tree";
import { useTimeline } from "../../../hooks/layout/use-timeline/use-timeline";
import { VENDORED_SURFACE_CLASS_NAMES } from "../../calendar/events-calendar/calendar-surfaces.constants";
import { createEventGroupFields } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-group-fields.utilities";

import { createTimelineLayout } from "./components/timeline-lanes/calendar-timeline-lanes.utilities";
import { TimelineNavigation } from "./components/timeline-navigation/timeline-navigation";
import {
  isSameRowSet,
  windowTimelineBars,
} from "./components/timeline-window/calendar-timeline-window.utilities";
import {
  COMPACT_TREE,
  DAY_VIEW_CLASS,
  DAY_ZOOM,
  LANE_ROWS,
  QUIET_VIEW_CLASS,
  renderBar,
  renderBarCard,
  renderBarMenu,
  TIMELINE_GANTT_PROPS,
  TREE,
  TREE_PANE_FIT,
  ZOOM,
} from "./timeline.constants";

import type { FacetFieldsFragment } from "../../../graphql/generated/operations";
import type { TimelineScale } from "../../../hooks/layout/use-layout-params/layout-names.types";
import type {
  CalendarEventRecord,
  GroupOrder,
} from "../../calendar/events-calendar/components/calendar-loader/calendar-records.types";
import type { CalendarNavigation } from "../../page/calendar-navigation-group/calendar-navigation-group.types";
import type { EventGroupLevel } from "../../querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { TimelineLayout } from "./components/timeline-lanes/calendar-timeline-lanes.types";
import type { TimelineBar } from "./timeline.types";
import type { ReactNode } from "react";

// 🔖 Type

/**
 * Events, row grouping, the shown period, and a navigation reporter.
 */
export interface TimelineProperties {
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
  grouping: readonly EventGroupLevel[];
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
export function Timeline(properties: Readonly<TimelineProperties>): ReactNode {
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
  // The zoom belongs to the scale it was set at; another starts at rest.
  const [zoomed, setZoomed] = useState({ scale, zoom: 1 });
  // The rows on screen, which alone get their bars, as last measured; `null` until laid out.
  const [measured, setMeasured] = useState<{
    layout: null | TimelineLayout;
    visible: null | ReadonlySet<string>;
  }>({ layout: null, visible: null });
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const { dialog, handleEventClick } = useBarDialog(timeZone);
  const { toCountColumns, toTimelineRows, watchVisibleRows } = useTimeline();
  const zoom = zoomed.scale === scale ? zoomed.zoom : 1;
  const { columns, rows } = useMemo(() => {
    const laid = toTimelineRows(events, grouping, {
      fields: createEventGroupFields(facets),
      groupOrder,
      tagColors: groupColors,
    });

    return { columns: toCountColumns(laid.counts), rows: laid };
  }, [
    events,
    facets,
    groupColors,
    groupOrder,
    grouping,
    toCountColumns,
    toTimelineRows,
  ]);
  const groups = useTimelineGroups(rows, grouping);
  // Overlapping bars are moved into lanes, so nothing is drawn over anything.
  const layout = useMemo(
    () => createTimelineLayout(rows, { scale, zoom }),
    [rows, scale, zoom],
  );
  // A measure of other rows, such as before a regrouping, would leave the
  // new rows bare, so every row counts as visible until they are measured.
  const visibleRows = measured.layout === layout ? measured.visible : null;
  const shownBars = useMemo(
    () => windowTimelineBars(layout.bars, visibleRows),
    [layout, visibleRows],
  );
  // The names column fits the widest row showing, so it follows every open and close.
  const tree = useTimelineTree(
    layout.resources,
    groups.collapsedGroups,
    compact ? COMPACT_TREE : TREE,
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle
  // The Gantt draws every bar it is handed, so only rows in view get theirs; rows keep one track each.
  // The body is measured on scroll and resize, which also catches a group collapsing or expanding.
  useEffect(
    () =>
      container === null
        ? undefined
        : watchVisibleRows(container, (visible) => {
            setMeasured((previous) =>
              previous.layout === layout &&
              isSameRowSet(previous.visible, visible)
                ? previous
                : { layout, visible },
            );
          }),
    [container, layout, watchVisibleRows],
  );

  // 🏁 Early Returns

  // 🎨 Markup
  return (
    <div
      ref={setContainer}
      className={className}
      data-testid="timeline"
      style={tree.style}
    >
      <Gantt<TimelineBar>
        {...TIMELINE_GANTT_PROPS}
        className={`h-full ${LANE_ROWS} ${VENDORED_SURFACE_CLASS_NAMES.ganttHeaders} ${VENDORED_SURFACE_CLASS_NAMES.ganttScrollbars} ${VENDORED_SURFACE_CLASS_NAMES.ganttTreePills} ${TREE_PANE_FIT}`}
        columns={columns}
        {...groups}
        date={anchor}
        events={shownBars}
        onDateChange={onDateChange}
        onEventClick={handleEventClick}
        onZoomChange={(next: number) => {
          setZoomed({ scale, zoom: next });
        }}
        renderEvent={renderBar}
        renderEventMenu={renderBarMenu}
        renderEventTooltip={renderBarCard}
        resources={layout.resources}
        scale={scale}
        timeZone={timeZone}
        treePanel={tree.panel}
        zoom={zoom}
        zoomRange={scale === "day" ? DAY_ZOOM : ZOOM}
      >
        <TimelineNavigation onNavigationChange={onNavigationChange} />
        <GanttView
          className={scale === "day" ? DAY_VIEW_CLASS : QUIET_VIEW_CLASS}
        />
      </Gantt>
      {dialog}
    </div>
  );
}
