import type { TimelineScale } from "../query-bar/hooks/use-layout-parameters/layout-names.types";

// 🏷️ Types

/**
 * The days a skeleton stands in for.
 */
export interface SkeletonDays {
  /**
   * The day the layout opens on, at noon in UTC.
   */
  anchor: Date;
  /**
   * The span a timeline shows at once.
   */
  scale: TimelineScale;
  /**
   * The reader's day; none in the build's shell, which writes no dates.
   */
  today: string | undefined;
}
