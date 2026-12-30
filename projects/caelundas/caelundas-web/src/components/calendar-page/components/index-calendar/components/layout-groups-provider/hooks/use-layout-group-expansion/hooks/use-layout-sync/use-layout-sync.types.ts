import type { GroupFacetsQuery } from "../../../use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type {
  RegisteredGroup,
  UseGroupFacetsResult,
} from "../../../use-group-facets/use-group-facets.types";
import type { UseLayoutOpenResult } from "../use-layout-open/use-layout-open.types";

// 🏷️ Types

/**
 * What syncs a layout's open groups and page strip with its facets.
 */
export interface UseLayoutSyncProperties {
  /** The groups drawn, and what reads every facet of them. */
  facets: Pick<UseGroupFacetsResult, "expandAll"> & {
    groups: null | readonly RegisteredGroup[];
  };
  /** The open groups. */
  open: Pick<UseLayoutOpenResult, "dispatch" | "open" | "state">;
  /** What the tree was read by; none while a layout has no tree. */
  query?: GroupFacetsQuery | undefined;
}

/**
 * What useLayoutSync returns.
 */
export interface UseLayoutSyncResult {
  /** Always absent: the hook only acts, so it has nothing to read. */
  nothing?: never;
  // TODO: Declare what the hook returns.
}
