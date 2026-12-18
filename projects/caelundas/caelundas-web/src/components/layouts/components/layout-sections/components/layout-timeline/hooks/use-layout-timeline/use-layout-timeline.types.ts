import type { TimelineScale } from "../../../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { TimelineBar } from "../../components/event-timeline/event-timeline.types";
import type { UseLayoutTimelineRowsResult } from "../use-layout-timeline-rows/use-layout-timeline-rows.types";
import type { UseLayoutTimelineBarDialogResult } from "./hooks/use-layout-timeline-bar-dialog/use-layout-timeline-bar-dialog.types";
import type { UseLayoutTimelineScaleResult } from "./hooks/use-layout-timeline-scale/use-layout-timeline-scale.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🏷️ Types

/**
 * The laid-out rows to draw, the scale and the zone.
 */
export interface UseLayoutTimelineOptions {
  scale: TimelineScale;
  timelineRows: UseLayoutTimelineRowsResult;
  timeZone: string;
}

/**
 * What the timeline's Gantt is given.
 */
export interface UseLayoutTimelineResult
  extends
    Pick<UseLayoutTimelineBarDialogResult, "dialog" | "handleEventClick">,
    Pick<
      UseLayoutTimelineScaleResult,
      "handleZoomChange" | "zoom" | "zoomRange"
    > {
  /**
   * The rows drawn, lanes included.
   */
  resources: GanttResource[];
  /**
   * Sets the body whose scroll and size decide the rows in view.
   */
  setContainer: (container: HTMLDivElement | null) => void;
  /**
   * The bars of the rows in view.
   */
  shownBars: GanttEvent<TimelineBar>[];
}
