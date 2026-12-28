import { useMemo } from "react";

import { toGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";
import { TOP_LEVEL } from "../use-group-level-store/calendar-group-tree.constants";
import { useGroupPageOptions } from "../use-group-page-options/use-group-page-options";

import type { GroupTree } from "../use-group-level-store/calendar-group-tree.types";
import type {
  AskedParent,
  PageRead,
} from "../use-open-group-reads/use-open-group-reads.types";
import type {
  PageQueries,
  UsePageQueriesResult,
  WantedPages,
} from "./use-page-queries.types";
import type { QueryClient } from "@tanstack/react-query";

// 🧩 Hook

/**
 * Lists the queries of the asked pages; a closed group keeps what it has, and drops a read still running.
 */
export function usePageQueries(
  client: QueryClient,
  tree: GroupTree | null,
  wanted: Readonly<WantedPages>,
): UsePageQueriesResult {
  const { asked, open } = wanted;

  // 🪝 Hooks
  const { groupPageOptions } = useGroupPageOptions();

  // 🏗 Setup
  // The same lists until what is asked changes: new ones on every render had the timeline redraw without end.
  const { parents, queries } = useMemo((): PageQueries => {
    const listed: PageQueries = { parents: [], queries: [] };

    if (tree === null) {
      return listed;
    }

    for (const read of listPageReads(tree, open, asked)) {
      const options = groupPageOptions(client, tree, read);
      const status = client.getQueryState(options.queryKey)?.status;

      if (read.isOpen || status !== "pending") {
        listed.parents.push(read.parent);
        listed.queries.push({ ...options, enabled: read.isOpen });
      }
    }

    return listed;
  }, [asked, client, groupPageOptions, open, tree]);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { groupPageOptions, parents, queries };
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
