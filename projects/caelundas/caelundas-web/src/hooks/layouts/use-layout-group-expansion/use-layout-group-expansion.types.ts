import type { TableGroupsValue } from "../../../components/layouts/layout-database-table/components/table-groups-provider/table-groups-provider.types";

// 🏷️ Types

/**
 * What every layout shares of its groups.
 */
export interface UseLayoutGroupExpansionResult {
  /**
   * Which groups are open and how far each list has loaded, with what to do to them; one object until the state changes.
   */
  groups: TableGroupsValue;
}
