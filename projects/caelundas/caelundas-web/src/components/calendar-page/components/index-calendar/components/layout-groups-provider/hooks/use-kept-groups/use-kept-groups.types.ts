import type { LoadedGroup } from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/**
 * What the kept groups give.
 */
export interface UseKeptGroupsResult {
  /**
   * The groups read now, else the last ones read; null before any was.
   */
  groups: null | readonly LoadedGroup[];
}
