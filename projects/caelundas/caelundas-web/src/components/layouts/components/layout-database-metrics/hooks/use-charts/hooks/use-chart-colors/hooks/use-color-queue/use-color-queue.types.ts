import type { MetricGroup } from "../../../../../../../../../calendar-frame/events-api.types";
import type { PendingGroup } from "../../../../../../components/layout-database-charts/layout-database-charts.types";

// 🏷️ Types

/**
 * What colorQueue gives.
 */
export interface UseColorQueueResult {
  /**
   * Stacks a group's subgroups, so the first pops first.
   */
  queueColored: (
    pending: PendingGroup[],
    group: MetricGroup,
    above: Readonly<{ depth: number; parent: string | undefined }>,
  ) => void;
  /**
   * Stacks the top groups so the first pops first.
   */
  seedPending: (groups: readonly MetricGroup[]) => PendingGroup[];
}
