import type { GroupLevelsQuery } from "../../../../../layout-groups-provider/hooks/use-group-levels/use-group-levels.types";

// 🏷️ Types

/**
 * What table query gives.
 */
export interface UseTableQueryResult {
  /**
   * What the table's groups are read by; named by its value, so it has no stable identity.
   */
  query: GroupLevelsQuery;
}
