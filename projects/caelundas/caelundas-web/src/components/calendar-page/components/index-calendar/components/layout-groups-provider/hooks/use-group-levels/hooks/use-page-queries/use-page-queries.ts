import { useCallback } from "react";

import { toGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";
import { TOP_LEVEL } from "../use-group-level-store/calendar-group-tree.constants";
import { useGroupPageOptions } from "../use-group-page-options/use-group-page-options";

import type { GroupTree } from "../use-group-level-store/calendar-group-tree.types";
import type { UseGroupPageOptionsResult } from "../use-group-page-options/use-group-page-options.types";
import type {
  AskedParent,
  PageRead,
} from "../use-open-group-reads/use-open-group-reads.types";
import type { UsePageQueriesResult } from "./use-page-queries.types";

// 🧩 Hook

/**
 * Lists the queries of the asked pages; a closed group keeps what it has, and drops a read still running.
 */
export function usePageQueries(): UsePageQueriesResult {
  // 🪝 Hooks
  const { groupPageOptions } = useGroupPageOptions();

  // 🏗 Setup
  const listPageQueries = useCallback<UsePageQueriesResult["listPageQueries"]>(
    (client, tree, { asked, open }) => {
      const parents: string[] = [];
      const queries: (ReturnType<
        UseGroupPageOptionsResult["groupPageOptions"]
      > & {
        enabled: boolean;
      })[] = [];

      if (tree === null) {
        return { parents, queries };
      }

      for (const read of listPageReads(tree, open, asked)) {
        const options = groupPageOptions(client, tree, read);
        const status = client.getQueryState(options.queryKey)?.status;

        if (read.isOpen || status !== "pending") {
          parents.push(read.parent);
          queries.push({ ...options, enabled: read.isOpen });
        }
      }

      return { parents, queries };
    },
    [groupPageOptions],
  );

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groupPageOptions, listPageQueries };
}

// 🔏 Private Functions

/** Every page to read beyond the tree: the asked pages it lacks, a parent's in order. */
function listPageReads(
  tree: GroupTree,
  open: ReadonlySet<string>,
  asked: ReadonlyMap<string, AskedParent>,
): PageRead[] {
  const reads: PageRead[] = [];
  // A level is read for all the places a group is open in, its events for each apart.
  const shown = new Set([TOP_LEVEL, ...Array.from(open, toGroupId)]);

  for (const [parent, { isEvents, page }] of asked) {
    const held = (isEvents ? tree.store.events : tree.store.levels).get(parent);

    for (let at = (held?.page.page ?? 0) + 1; at <= page; at += 1) {
      const isOpen = (isEvents ? open : shown).has(parent);

      reads.push({ isEvents, isOpen, page: at, parent });
    }
  }

  return reads;
}
