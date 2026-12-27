import { useQueries, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";

import {
  dropEmptyPlaces,
  findMissing,
} from "../use-group-level-store/calendar-group-store.utilities";
import { useLevelMerging } from "../use-level-merging/use-level-merging";
import { usePageQueries } from "../use-page-queries/use-page-queries";

import { NONE_ASKED, OPEN_GROUP_KEY } from "./use-open-group-reads.constants";

import type { GroupBatchRead } from "../../../../../../../../../calendar-frame/events-api.types";
import type { GroupTree } from "../use-group-level-store/calendar-group-tree.types";
import type {
  AskedParent,
  UseOpenGroupReadsResult,
} from "./use-open-group-reads.types";
import type { UseQueryResult } from "@tanstack/react-query";

// 🧩 Hook

/**
 * Reads each open group the tree lacks, and each page asked for, as a query of its own.
 */
export function useOpenGroupReads(
  tree: GroupTree | null,
  open: ReadonlySet<string>,
): UseOpenGroupReadsResult {
  // 🪝 Hooks
  const { mergeLevels, pruneOpenIds } = useLevelMerging();
  const client = useQueryClient();
  const { groupPageOptions, listPageQueries } = usePageQueries();
  const key = tree?.store.key ?? "";
  const [kept, setKept] = useState({ asked: NONE_ASKED, key });

  // 🏗 Setup
  // Another query starts over, with only its open groups asked.
  const asked = kept.key === key ? kept.asked : NONE_ASKED;
  // Listed anew, `failed` would change on every render, and the timeline would redraw without end.
  const { parents, queries } = useMemo(
    () => listPageQueries(client, tree, { asked, open }),
    [asked, client, listPageQueries, open, tree],
  );

  const { errors, reads } = useQueries({ combine: combineReads, queries });
  // After the levels read since, whose counts say where a group has events; what is new renders again at once.
  const merged = useMemo(
    () =>
      tree === null ? null : { ...tree, store: mergeLevels(tree.store, reads) },
    [mergeLevels, reads, tree],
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
    [client, groupPageOptions, tree],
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
