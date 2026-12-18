import { useLayoutTimelineBarDialog } from "./hooks/use-layout-timeline-bar-dialog/use-layout-timeline-bar-dialog";
import { useLayoutTimelineClusters } from "./hooks/use-layout-timeline-clusters/use-layout-timeline-clusters";
import { useLayoutTimelineLanes } from "./hooks/use-layout-timeline-lanes/use-layout-timeline-lanes";
import { useLayoutTimelineScale } from "./hooks/use-layout-timeline-scale/use-layout-timeline-scale";
import { useLayoutTimelineWindow } from "./hooks/use-layout-timeline-window/use-layout-timeline-window";

import type {
  UseLayoutTimelineOptions,
  UseLayoutTimelineResult,
} from "./use-layout-timeline.types";

// 🧩 Hook

/**
 * Gives what the timeline draws: clustered markers, bars in lanes and in view, the zoom and the bar dialog.
 */
export function useLayoutTimeline(
  options: Readonly<UseLayoutTimelineOptions>,
): UseLayoutTimelineResult {
  const { scale, timelineRows, timeZone } = options;

  // 🪝 Hooks
  const { handleZoomChange, zoom, zoomRange } = useLayoutTimelineScale(scale);
  const clusters = useLayoutTimelineClusters(timelineRows.rows.events, {
    scale,
    zoom,
  });
  // Overlapping bars are moved into lanes, so nothing is drawn over anything.
  const { layout } = useLayoutTimelineLanes(
    timelineRows.rows.resources,
    clusters.bars,
    {
      scale,
      span: clusters.span,
    },
  );
  const { setContainer, shownBars } = useLayoutTimelineWindow(layout);
  const { dialog, handleEventClick } = useLayoutTimelineBarDialog(timeZone);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    dialog,
    handleEventClick,
    handleZoomChange,
    resources: layout.resources,
    setContainer,
    shownBars,
    zoom,
    zoomRange,
  };
}
