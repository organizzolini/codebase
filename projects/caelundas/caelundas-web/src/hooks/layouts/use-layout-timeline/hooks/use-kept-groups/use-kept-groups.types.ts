import type { LoadedGroup } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";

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
