import { readLevel } from "./group-pages-api.utilities";
import {
  applyPages,
  emptyStore,
} from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-store.utilities";
import { TOP_LEVEL } from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.constants";

import type { GroupPageRead } from "../../../../../calendar-frame/events-api.types";
import type {
  GroupLevelsQuery,
  GroupTree,
  GroupTreeOptions,
} from "./hooks/use-group-levels/hooks/use-group-level-store/calendar-group-tree.types";
import type { QueryClient } from "@tanstack/react-query";

// 🌎 Public Functions

/**
 * Reads the top level's page, and when asked every page after it; what is open beneath is read once drawn.
 */
export async function readGroupTree(
  client: QueryClient,
  query: GroupLevelsQuery,
  { isEveryPage, signal }: Readonly<GroupTreeOptions>,
): Promise<GroupTree> {
  const key = JSON.stringify(query);
  const page = query.page ?? 1;
  const first = await readLevel(client, query, {
    page,
    parent: TOP_LEVEL,
    signal,
  });
  const last = isEveryPage ? first.page.count : page;
  const later: Promise<GroupPageRead>[] = [];

  for (let next = page + 1; next <= last; next += 1) {
    later.push(
      readLevel(client, query, { page: next, parent: TOP_LEVEL, signal }),
    );
  }

  const pages = [first, ...(await Promise.all(later))];

  return { query, store: applyPages(emptyStore(key), key, pages) };
}

// 🔏 Private Functions
