import type { TimelineBar } from "../../../components/layouts/layout-timeline/layout-timeline.types";
import type { TimelineScale } from "../../layout/use-layout-parameters/layout-names.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What timeline clusters gives.
 */
export interface UseTimelineClustersResult {
  /**
   * Gathers markers that would overlap into bars counting them; a run.
   */
  clusterTimelineBars: (
    bars: readonly GanttEvent<TimelineBar>[],
    span: number,
  ) => GanttEvent<TimelineBar>[];
  /**
   * How much time one marker's width covers at a scale.
   */
  getClusterSpan: (scale: TimelineScale, zoom: number) => number;
}
