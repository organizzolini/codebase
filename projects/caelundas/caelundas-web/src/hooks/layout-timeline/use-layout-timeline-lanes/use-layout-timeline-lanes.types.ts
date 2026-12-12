import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { TimelineScale } from "../../layout/use-layout-parameters/layout-names.types";
import type { GanttEvent, GanttResource } from "@codebase/presentation";

// 🏷️ Types

/**
 * The timeline's rows and bars, with overlapping bars moved to lanes.
 */
export interface UseLayoutTimelineLanesResult {
  bars: GanttEvent<TimelineBar>[];
  resources: GanttResource[];
}

/**
 * The scale the lanes are drawn at, and the time one marker covers there.
 */
export interface UseLayoutTimelineLanesView {
  scale: TimelineScale;
  /**
   * How much time one marker's width covers, in milliseconds.
   */
  span: number;
}
