import type { LoadedGroup } from "../../../../hooks/use-event-pages/hooks/use-page-readers/events-api.types";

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
