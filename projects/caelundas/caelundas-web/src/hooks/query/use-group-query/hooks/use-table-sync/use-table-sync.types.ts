import type { PageData } from "../../../../../components/querying/query-bar/components/query-data/components/data-api/events-api.types";
import type {
  GroupLevelsQuery,
  UseGroupLevelsResult,
} from "../../../../query-data/use-group-levels/use-group-levels.types";
import type { UseTableOpenResult } from "../use-table-open/use-table-open.types";

// 🏷️ Types

/**
 * What keeps the table's open groups and page strip in step with the groups its levels read.
 */
export interface UseTableSyncProperties {
  /** The groups read, one level at a time. */
  levels: UseGroupLevelsResult;
  /** Called with where the top level's page stands each time it is read, and not while it is unread. */
  onPageChange?: ((page: PageData) => void) | undefined;
  /** The open groups. */
  open: Pick<UseTableOpenResult, "dispatch" | "open" | "state">;
  /** What the levels were read by. */
  query: GroupLevelsQuery;
}
