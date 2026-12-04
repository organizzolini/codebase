import type { TimelineBar } from "../../../components/calendar-display/calendar-timeline/calendar-timeline.types";
import type { GanttEvent } from "@codebase/presentation";

// 🏷️ Types

/**
 * Reads a run of markers: the names and records it holds, its preview title, and the bar that stands for it.
 */
export interface UseClusterRunsResult {
  /**
   * Every name and record a run of markers holds, in order.
   */
  collectRun: (run: readonly GanttEvent<TimelineBar>[]) => TimelineBar;
  /**
   * A cluster's title: its names, comma separated and cut short, with how many more follow.
   */
  previewEvents: (names: readonly string[]) => string;
  /**
   * One bar for a run of markers: the marker itself when alone, or a count bar running until the run ends.
   */
  toCluster: (
    first: GanttEvent<TimelineBar>,
    run: readonly GanttEvent<TimelineBar>[],
    bar: Readonly<{ data: TimelineBar; end: number; title: string }>,
  ) => GanttEvent<TimelineBar>;
  // TODO: Declare what the hook returns.
}
