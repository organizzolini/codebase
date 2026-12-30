import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🏷️ Types

/**
 * A cell, and what its groups leave to a bar.
 */
export interface UseCellGroupsProperties {
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * The span whose events throughout it a bar draws.
   */
  leftOut: EventSpan;
  /**
   * The day or `YYYY-MM` month its groups open in.
   */
  period: string;
  timeZone: string;
}

/**
 * What cell groups gives.
 */
export interface UseCellGroupsResult {
  groups: EventGroupNode[];
}
