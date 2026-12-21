import type { GroupLevelsQuery } from "../../../use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type {
  RegisteredGroup,
  UseGroupLevelsResult,
} from "../../../use-group-levels/use-group-levels.types";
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

/**
 * What useLayoutSync returns.
 */
export interface UseLayoutSyncResult {
  /** Always absent: the hook only acts, so it has nothing to read. */
  nothing?: never;
  // TODO: Declare what the hook returns.
}
