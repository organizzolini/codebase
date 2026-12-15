import type { PageData } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  GroupLevelsQuery,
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
  levels: Pick<UseGroupLevelsResult, "expandAll" | "pages"> & {
    groups: null | readonly RegisteredGroup[];
  };
  /** Called with where the top level's page stands each time it is read, and not while it is unread. */
  onPageChange?: ((page: PageData) => void) | undefined;
  /** The open groups. */
  open: Pick<UseLayoutOpenResult, "dispatch" | "open" | "state">;
  /** What the levels were read by. */
  query: GroupLevelsQuery;
}
