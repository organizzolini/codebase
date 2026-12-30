import type { EventSpan } from "../../../../../../../calendar-frame/events-api.types";
import type { EventGroupNode } from "../../../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🏷️ Types

/**
 * A day or month cell, and what its groups leave to a bar.
 */
export interface UseCellGroupsProperties {
  groupColors: ReadonlyMap<string, string> | undefined;
  /**
   * The span around it whose events through all of it a bar draws.
   */
  leftOut: EventSpan;
  /**
   * The day, or the month as `YYYY-MM`, which names where its groups open.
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
