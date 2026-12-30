import { createElement } from "react";

import { formatDrawnTimes } from "../../../../../calendar-page/components/index-calendar/hooks/use-event-format/calendar-format.utilities";

import { EventTimelineCard } from "./components/event-timeline-card/event-timeline-card";
import { EventTimelineMenu } from "./components/event-timeline-menu/event-timeline-menu";
import { EventTimeline } from "./components/event-timeline/event-timeline";
import {
  TIMELINE_DAY_INTERVAL,
  TIMELINE_UNIT_WIDTHS,
} from "./hooks/use-layout-timeline-clusters/hooks/use-bar-clustering/use-bar-clustering.constants";

import type { TimelineScale } from "../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { TimelineBar } from "./components/event-timeline/event-timeline.types";
import type { GanttRenderEventProps } from "@codebase/presentation";
import type { ReactNode } from "react";

// 🔐 Private Constants

const QUIET_LABELS = "[&_[data-slot=gantt-bar-label]]:hidden";

const DAY_VIEW_CLASS = "min-h-0 flex-1 border-t";

// A scale coarser than a day has no bar titles, and stacks the rows of
// `TimelinePeriodRow` over the Gantt's own two in its header.
const QUIET_VIEW_CLASS = `${DAY_VIEW_CLASS} ${QUIET_LABELS} [&_[data-slot=gantt-timeline-header]]:flex [&_[data-slot=gantt-timeline-header]]:flex-col`;

const THREE_ROW_VIEW_CLASS = `${QUIET_VIEW_CLASS} [&_[data-slot=gantt-tree-header]]:h-24 [&_[data-slot=gantt-timeline-pane]_[data-slot=scroll-area]>[data-orientation=vertical]]:top-[97px]!`;

// 🔑 Public Constants

export const INTERACTIONS = { drag: false, resize: false, selectSlot: false };

// The Gantt draws a day's axis in columns of no fewer than fifteen minutes;
// zooming in a day as far as fifteen times spreads each minute over the
// width a column takes at rest, so moments a minute apart read apart.
export const DAY_ZOOM = { max: 15, min: 0.5, step: 0.5 };

export const ZOOM = { max: 3, min: 0.5, step: 0.25 };

// Beside a marker, titles run into neighbors at any scale coarser than a day,
// so only a day's titles are drawn there; the lanes of a row read as one.
export const LANE_ROWS =
  "[&_[data-slot=gantt-row-group]:has(+[data-gantt-row-id*='#'])]:border-b-transparent";

/**
 * The timeline body's classes at each scale.
 */
export const VIEW_CLASSES: Readonly<Record<TimelineScale, string>> = {
  day: DAY_VIEW_CLASS,
  month: THREE_ROW_VIEW_CLASS,
  week: THREE_ROW_VIEW_CLASS,
  year: `${QUIET_VIEW_CLASS} [&_[data-slot=gantt-tree-header]]:h-32 [&_[data-slot=gantt-timeline-pane]_[data-slot=scroll-area]>[data-orientation=vertical]]:top-[129px]!`,
};

// The column widths the clusters are sized by, handed to the Gantt rather
// than left to its defaults, so the two always agree.
// The lanes are taller than the Gantt's own, to give the symbols room.
export const TIMELINE_METRICS = {
  laneHeight: 1.75,
  unitWidths: TIMELINE_UNIT_WIDTHS,
};

// A phone gives the row names a narrow column and the time the rest.
export const COMPACT_TREE = { minWidth: 120, nameColumnWidth: 104, width: 168 };

export const TREE = { nameColumnWidth: 176, width: 272 };

/**
 * The pixels the count column takes.
 */
export const COUNT_COLUMN_WIDTH = 88;

/**
 * The Gantt props that never change: the tree column is named Groups.
 */
export const TIMELINE_GANTT_PROPS = {
  barLabel: "auto",
  i18n: {
    functions: { formatEventTime: formatDrawnTimes },
    labels: { resources: "Groups" },
  },
  infiniteScroll: false,
  initialCenter: "anchor",
  interactions: INTERACTIONS,
  interval: TIMELINE_DAY_INTERVAL,
  metrics: TIMELINE_METRICS,
  rowCheckboxes: false,
  scheduleMode: "single",
  summaryBars: false,
} as const;

// The tree pane grows past its set width to the one the rows need, which a
// drag may still widen; the width is a variable on the timeline's wrapper.
export const TREE_PANE_FIT =
  "[&_[data-slot=gantt-tree-pane]]:min-w-(--timeline-tree-width)";

export const TIMELINE_VIEWPORT =
  '[data-slot="gantt-timeline-pane"] [data-slot="scroll-area-viewport"]';

/**
 * The one row an ungrouped timeline draws every event in.
 */
export const ALL_EVENTS_ROW = { id: "all", title: "All events" } as const;

/** A row's event count as a solid pill over the sky. */
export const COUNT_PILL_CLASS_NAME =
  "bg-background rounded-md border px-2 py-0.5";

/**
 * Draws the content of a bar the Gantt hands over.
 */
export const renderBar = (
  properties: GanttRenderEventProps<TimelineBar>,
): ReactNode =>
  createElement(EventTimeline, { occurrence: properties.occurrence });

/**
 * Draws the hover card of a bar the Gantt hands over.
 */
export const renderBarCard = (
  properties: GanttRenderEventProps<TimelineBar>,
): ReactNode =>
  createElement(EventTimelineCard, { occurrence: properties.occurrence });

/** An event bar's context menu; none for count markers or titles. */
export const renderBarMenu = (
  properties: GanttRenderEventProps<TimelineBar>,
): ReactNode => {
  const records = properties.occurrence.event.data?.records ?? [];
  const [record] = records;

  return records.length === 1 && record !== undefined
    ? createElement(EventTimelineMenu, { event: record })
    : null;
};

/**
 * Vendored Gantt surfaces, set through class hooks.
 */
export const GANTT_SURFACE_CLASS_NAMES = {
  // The Gantt holds every touch on a bar for a drag, which is off here; this lets a swipe that starts on one scroll.
  ganttBars: "[&_[data-slot=gantt-bar]]:touch-auto",
  ganttHeaders:
    "[&_[data-slot=gantt-timeline-header]]:bg-transparent [&_[data-slot=gantt-tree-header]]:bg-transparent",
  ganttScrollbars:
    "[&_[data-slot=gantt-timeline-scrollbar-rail]]:bg-background [&_[data-slot=gantt-tree-scrollbar-rail]]:bg-transparent [&_[data-slot=scroll-area-scrollbar]]:bg-background",
  ganttTreePills:
    "[&_[data-slot=gantt-tree-header]_.truncate]:bg-background [&_[data-slot=gantt-tree-header]_.truncate]:border [&_[data-slot=gantt-tree-header]_.truncate]:rounded-md [&_[data-slot=gantt-tree-header]_.truncate]:px-2 [&_[data-slot=gantt-tree-header]_.truncate]:py-0.5 [&_[data-slot=gantt-tree-cell]_.truncate]:bg-background [&_[data-slot=gantt-tree-cell]_.truncate]:border [&_[data-slot=gantt-tree-cell]_.truncate]:rounded-md [&_[data-slot=gantt-tree-cell]_.truncate]:px-2 [&_[data-slot=gantt-tree-cell]_.truncate]:py-0.5 [&_[data-slot=gantt-tree-cell]_.truncate]:w-fit [&_[data-slot=gantt-tree-cell]_.truncate]:max-w-full [&_[data-slot=gantt-tree-cell]_.truncate:empty]:hidden [&_[data-slot=gantt-tree-header]_.truncate]:w-fit [&_[data-slot=gantt-tree-header]_.truncate]:max-w-full [&_[data-slot=gantt-tree-cell]_span.w-5]:hidden",
} as const;
