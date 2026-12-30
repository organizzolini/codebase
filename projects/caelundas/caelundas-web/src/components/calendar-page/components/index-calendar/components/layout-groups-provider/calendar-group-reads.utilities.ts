import { readFacet } from "./group-pages-api.utilities";
import {
  applyPages,
  emptyStore,
} from "./hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-store.utilities";
import { TOP_FACET } from "./hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.constants";

import type { GroupPageRead } from "../../../../../calendar-frame/events-api.types";
import type {
  GroupFacetsQuery,
  GroupTree,
  GroupTreeOptions,
} from "./hooks/use-group-facets/hooks/use-group-facet-store/calendar-group-tree.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads the top facet's page, and when asked every page after it; what is open beneath is read once drawn.
 */
export async function readGroupTree(
  client: QueryClient,
  query: GroupFacetsQuery,
  { isEveryPage, signal }: Readonly<GroupTreeOptions>,
): Promise<GroupTree> {
  const key = JSON.stringify(query);
  const page = query.page ?? 1;
  const first = await readFacet(client, query, {
    page,
    parent: TOP_FACET,
    signal,
  });
  const last = isEveryPage ? first.page.count : page;
  const later: Promise<GroupPageRead>[] = [];

  for (let next = page + 1; next <= last; next += 1) {
    later.push(
      readFacet(client, query, { page: next, parent: TOP_FACET, signal }),
    );
  }

  const pages = [first, ...(await Promise.all(later))];

  return { query, store: applyPages(emptyStore(key), key, pages) };
}

// 🔏 Private Functions
