import type { TimelineBar } from "../../../../../../../../../components/events/event-timeline/event-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * What a run of overlapping markers is drawn as.
 */
export interface UseClusterRunResult {
  /**
   * Every name and record a run of markers holds, in order.
   */
  collectRun: (run: readonly GanttEvent<TimelineBar>[]) => TimelineBar;
  /**
   * A title of the names, cut short, with how many more follow.
   */
  previewEvents: (names: readonly string[]) => string;
  /**
   * One bar for a run: the marker itself when alone, or a count bar.
   */
  toCluster: (
    first: GanttEvent<TimelineBar>,
    run: readonly GanttEvent<TimelineBar>[],
    bar: Readonly<{ data: TimelineBar; end: number; title: string }>,
  ) => GanttEvent<TimelineBar>;
}
