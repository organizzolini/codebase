import { DEFAULT_PAGE_SIZE } from "../../../../../../../../../layouts/components/layout-sections/calendar-reads.constants";
import { readGroupBatch } from "../../../../group-pages-api.utilities";
import { OPEN_GROUP_KEY } from "../use-open-group-reads/use-open-group-reads.constants";

import type {
  GroupBatchRead,
  GroupPagesOptions,
} from "../../../../../../../../../calendar-frame/events-api.types";
import type {
  GroupFacetsQuery,
  GroupTree,
} from "../use-group-facet-store/calendar-group-tree.types";
import type { PageRead } from "../use-open-group-reads/use-open-group-reads.types";
import type { UseGroupPageOptionsResult } from "./use-group-page-options.types";
import type { QueryClient } from "@tanstack/react-query";

// 🧩 Hook

/**
 * Gives the options one page of groups is read by.
 */
export function useGroupPageOptions(): UseGroupPageOptionsResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groupPageOptions, toGroupPagesOptions };
}

// 🔏 Private Functions

/** One parent's page, read as a query of its own. */
function groupPageOptions(
  client: QueryClient,
  { query }: Pick<GroupTree, "query">,
  { isEvents, page, parent }: Omit<PageRead, "isOpen">,
): {
  queryFn: (context: { signal: AbortSignal }) => Promise<GroupBatchRead>;
  queryKey: readonly unknown[];
  retry: false;
} {
  const targets = [{ page, parent }];

  return {
    queryFn: async ({ signal }): Promise<GroupBatchRead> =>
      readGroupBatch(client, query, {
        events: isEvents ? targets : [],
        facets: isEvents ? [] : targets,
        signal,
      }),
    queryKey: [OPEN_GROUP_KEY, query, isEvents, parent, page],
    // Each read retries itself; this only composes them.
    retry: false,
  };
}

/**
 * The options for a page of the groups beneath parents, which Expand all reads by.
 */
function toGroupPagesOptions(
  query: GroupFacetsQuery,
  options: Readonly<{
    depth: number;
    page: number;
    parents: readonly string[];
  }>,
): GroupPagesOptions {
  return {
    depth: options.depth,
    extras: query.extras,
    page: { page: options.page, size: query.pageSize ?? DEFAULT_PAGE_SIZE },
    parents: options.parents,
  };
}
