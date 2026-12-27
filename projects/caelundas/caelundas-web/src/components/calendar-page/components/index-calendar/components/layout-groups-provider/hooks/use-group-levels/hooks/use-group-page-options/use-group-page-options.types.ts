import type {
  GroupBatchRead,
  GroupPagesOptions,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsQuery,
  GroupTree,
} from "../use-group-level-store/calendar-group-tree.types";
import type { PageRead } from "../use-open-group-reads/use-open-group-reads.types";
import type { QueryClient } from "@tanstack/react-query";

// 🏷️ Types

/**
 * What groupPageOptions gives.
 */
export interface UseGroupPageOptionsResult {
  /**
   * One parent's page, read as a query of its own.
   */
  groupPageOptions: (
    client: QueryClient,
    tree: Pick<GroupTree, "query">,
    read: Omit<PageRead, "isOpen">,
  ) => {
    queryFn: (context: { signal: AbortSignal }) => Promise<GroupBatchRead>;
    queryKey: readonly unknown[];
    retry: false;
  };
  /**
   * The options for a page of the groups beneath parents.
   */
  toGroupPagesOptions: (
    query: GroupLevelsQuery,
    options: Readonly<{
      depth: number;
      page: number;
      parents: readonly string[];
    }>,
  ) => GroupPagesOptions;
}
