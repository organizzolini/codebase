import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

import { toGroupId } from "../../../../../calendar-providers/hooks/use-open-query/open-places.utilities";
import { groupPageOptions } from "../../../../calendar-group-reads.utilities";
import {
  dropEmptyPlaces,
  findMissing,
  mergeLevels,
  pruneOpenIds,
} from "../use-group-level-store/calendar-group-store.utilities";
import { TOP_LEVEL } from "../use-group-level-store/calendar-group-tree.constants";

import { NONE_ASKED, OPEN_GROUP_KEY } from "./use-open-group-reads.constants";

import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";
import type { GroupTree } from "../use-group-level-store/calendar-group-tree.types";
import type {
  AskedParent,
  PageRead,
  UseOpenGroupReadsResult,
} from "./use-open-group-reads.types";
import type { QueryClient, UseQueryResult } from "@tanstack/react-query";

// 🧩 Hook

/**
 * Reads each open group the tree lacks, and each page asked for, as a query of its own.
 */
export function useOpenGroupReads(
  tree: GroupTree | null,
  open: ReadonlySet<string>,
): UseOpenGroupReadsResult {
  // 🪝 Hooks
  const client = useQueryClient();
  const key = tree?.store.key ?? "";
  const [kept, setKept] = useState({ asked: NONE_ASKED, key });

  // 🏗 Setup
  // Another query starts over, with only its open groups asked.
  const asked = kept.key === key ? kept.asked : NONE_ASKED;
  const { parents, queries } = listPageQueries(client, tree, { asked, open });

  const { errors, reads } = useQueries({ combine: combineReads, queries });
  // After the levels read since, whose counts say where a group has events; what is new renders again at once.
  const merged = useMemo(
    () =>
      tree === null ? null : { ...tree, store: mergeLevels(tree.store, reads) },
    [reads, tree],
  );
  const wanted =
    merged === null
      ? asked
      : withOpened(asked, merged, pruneOpenIds(open, merged.store.levels));

  if (kept.key !== key || kept.asked !== wanted) {
    setKept({ asked: wanted, key });
  }

  const failed = useMemo(
    () => new Set(parents.filter((_parent, index) => errors[index] !== null)),
    [errors, parents],
  );

  // 💪 Handlers
  const want = useCallback(
    (parent: string, next: AskedParent): void => {
      if (tree === null) {
        return;
      }

      setKept((held) =>
        held.key !== tree.store.key ||
        (held.asked.get(parent)?.page ?? 0) >= next.page
          ? held
          : { ...held, asked: new Map(held.asked).set(parent, next) },
      );
      void client.resetQueries({
        exact: true,
        predicate: (query) => query.state.status === "error",
        queryKey: groupPageOptions(client, tree, { ...next, parent }).queryKey,
      });
    },
    [client, tree],
  );

  const retry = useCallback((): void => {
    void client.resetQueries({
      predicate: (query) => query.state.status === "error",
      queryKey: [OPEN_GROUP_KEY, tree?.query],
    });
  }, [client, tree]);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    error: errors.find((error) => error !== null) ?? null,
    failed,
    reads,
    retry,
    want,
  };
}

// 🔏 Private Functions

/** The pages answered, and each query's error unless it is being sent again. */
function combineReads(results: UseQueryResult<GroupBatchRead>[]): {
  errors: (Error | null)[];
  reads: GroupBatchRead[];
} {
  return {
    errors: results.map((result) => (result.isFetching ? null : result.error)),
    reads: results.flatMap((result) => result.data ?? []),
  };
}

/** The queries of the asked pages, and the parent of each. A closed group keeps what it has, and drops a read still running. */
function listPageQueries(
  client: QueryClient,
  tree: GroupTree | null,
  {
    asked,
    open,
  }: Readonly<{
    asked: ReadonlyMap<string, AskedParent>;
    open: ReadonlySet<string>;
  }>,
): {
  parents: string[];
  queries: (ReturnType<typeof groupPageOptions> & { enabled: boolean })[];
} {
  const parents: string[] = [];
  const queries: (ReturnType<typeof groupPageOptions> & {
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
}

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

/** What is asked once every open group the tree lacks has its first page asked; the same map when it has. */
function withOpened(
  asked: ReadonlyMap<string, AskedParent>,
  tree: GroupTree,
  open: readonly string[],
): ReadonlyMap<string, AskedParent> {
  const { query, store } = tree;
  const missing = findMissing(store, open, query.grouping?.levels.length);
  const events = dropEmptyPlaces(store, missing.events, query.extras?.spans);
  const added = [
    ...missing.parents.map((parent) => [parent, false] as const),
    ...events.map((parent) => [parent, true] as const),
  ].filter(([parent]) => !asked.has(parent));

  if (added.length === 0) {
    return asked;
  }

  const next = new Map(asked);

  for (const [parent, isEvents] of added) {
    next.set(parent, { isEvents, page: 1 });
  }

  return next;
}
