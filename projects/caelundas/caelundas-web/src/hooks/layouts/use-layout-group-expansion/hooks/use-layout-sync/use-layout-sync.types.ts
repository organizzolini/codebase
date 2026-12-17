import type { GroupLevelsQuery } from "../../../../../components/querying/query-bar/components/query-data/components/data-group-tree/calendar-group-tree.types";
import type {
  RegisteredGroup,
  UseGroupLevelsResult,
} from "../../../../query-data/use-group-levels/use-group-levels.types";
import type { UseLayoutOpenResult } from "../use-layout-open/use-layout-open.types";

// 🏷️ Types

/**
 * What syncs a layout's open groups and page strip with its levels.
 */
export interface UseLayoutSyncProperties {
  /** The groups drawn, and what reads every level of them. */
  levels: Pick<UseGroupLevelsResult, "expandAll"> & {
    groups: null | readonly RegisteredGroup[];
  };
  /** The open groups. */
  open: Pick<UseLayoutOpenResult, "dispatch" | "open" | "state">;
  /** What the tree was read by; none while a layout has no tree. */
  query?: GroupLevelsQuery | undefined;
}
