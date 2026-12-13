import { useLayoutTimelineBarDialog } from "./hooks/use-layout-timeline-bar-dialog/use-layout-timeline-bar-dialog";
import { useLayoutTimelineClusters } from "./hooks/use-layout-timeline-clusters/use-layout-timeline-clusters";
import { useLayoutTimelineLanes } from "./hooks/use-layout-timeline-lanes/use-layout-timeline-lanes";
import { useLayoutTimelineRows } from "./hooks/use-layout-timeline-rows/use-layout-timeline-rows";
import { useLayoutTimelineScale } from "./hooks/use-layout-timeline-scale/use-layout-timeline-scale";
import { useLayoutTimelineTree } from "./hooks/use-layout-timeline-tree/use-layout-timeline-tree";
import { useLayoutTimelineWindow } from "./hooks/use-layout-timeline-window/use-layout-timeline-window";

import type {
  UseLayoutTimelineData,
  UseLayoutTimelineOptions,
  UseLayoutTimelineResult,
} from "./use-layout-timeline.types";

// 🧩 Hook

/**
 * Gives what the timeline draws: laid-out rows, clustered markers, bars in lanes and in view, the tree, the zoom and the bar dialog.
 */
export function useLayoutTimeline(
  options: Readonly<UseLayoutTimelineOptions>,
  data: Readonly<UseLayoutTimelineData>,
): UseLayoutTimelineResult {
  const { colorOf, compact, events, groupColors, grouping, scale, timeZone } =
    options;
  const { groups: loadedGroups, open } = data;

  // 🪝 Hooks
  const { handleZoomChange, zoom, zoomRange } = useLayoutTimelineScale(scale);
  const { columns, rows } = useLayoutTimelineRows({
    colorOf,
    events,
    expanded: open.state.expanded,
    groupColors,
    grouping,
    groups: loadedGroups,
  });
  const clusters = useLayoutTimelineClusters(rows.events, { scale, zoom });
  // Overlapping bars are moved into lanes, so nothing is drawn over anything.
  const { layout } = useLayoutTimelineLanes(rows.resources, clusters.bars, {
    scale,
    span: clusters.span,
  });
  const { setContainer, shownBars } = useLayoutTimelineWindow(layout);
  const { groups, panel, style } = useLayoutTimelineTree({
    compact,
    grouping,
    open,
    resources: layout.resources,
    rows,
  });
  const { dialog, handleEventClick } = useLayoutTimelineBarDialog(timeZone);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    columns,
    dialog,
    groups,
    handleEventClick,
    handleZoomChange,
    resources: layout.resources,
    setContainer,
    shownBars,
    treePanel: panel,
    treeStyle: style,
    zoom,
    zoomRange,
  };
}
