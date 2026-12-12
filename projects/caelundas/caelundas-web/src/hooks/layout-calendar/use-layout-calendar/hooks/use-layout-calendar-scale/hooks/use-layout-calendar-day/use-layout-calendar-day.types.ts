import type { LayoutCalendarGeometry } from "../../../../../../../components/layouts/layout-calendar/layout-calendar.types";
import type { ClusterTuning } from "../../../../../use-layout-calendar-clusters/calendar-clusters.types";

// 🏷️ Types

/**
 * How the day lays out and merges its busy days.
 */
export interface UseLayoutCalendarDayResult {
  /**
   * How the scale's calendar is framed and scrolls.
   */
  geometry: LayoutCalendarGeometry;
  /**
   * How events merge into clusters; none when the scale merges nothing.
   */
  tuning: ClusterTuning | undefined;
}
