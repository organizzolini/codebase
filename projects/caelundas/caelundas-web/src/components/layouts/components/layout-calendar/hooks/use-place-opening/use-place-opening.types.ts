import type { EventGroupNode } from "../../../../../query-bar/hooks/use-group-query/event-groups.types";

// 🏷️ Types

/**
 * A place, as `toPlace` names it, and the groups drawn there.
 */
export interface DrawnPlace {
  /**
   * Null while they are still to be read.
   */
  groups: null | readonly EventGroupNode[];
  place: string;
}

/**
 * What place opening gives.
 */
export interface UsePlaceOpeningResult {
  /**
   * Whether every group read is open, at every level; undefined with none to open.
   */
  isOpen: boolean | undefined;
  /**
   * Opens every group, or closes them once all are open.
   */
  toggle: () => void;
}
