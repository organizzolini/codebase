import type { LayoutCalendarGeometry } from "../../../../../../../components/layouts/layout-calendar/layout-calendar.types";
import type { ClusterTuning } from "../../../../../use-layout-calendar-clusters/calendar-clusters.types";

// 🏷️ Types

/**
 * How the month lays out; it merges nothing.
 */
export interface UseLayoutCalendarMonthResult {
  /**
   * How the scale's calendar is framed and scrolls.
   */
  geometry: LayoutCalendarGeometry;
  /**
   * How events merge into clusters; none when the scale merges nothing.
   */
  tuning: ClusterTuning | undefined;
}
