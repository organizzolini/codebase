import type { TimelineLayout } from "../../../components/layouts/layout-timeline/components/timeline-lanes/calendar-timeline-lanes.types";
import type { TimelineScale } from "../../layout/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * The timeline's rows and bars, with overlapping bars moved to lanes; the same layout until they change.
 */
export interface UseLayoutTimelineLanesResult {
  layout: TimelineLayout;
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
