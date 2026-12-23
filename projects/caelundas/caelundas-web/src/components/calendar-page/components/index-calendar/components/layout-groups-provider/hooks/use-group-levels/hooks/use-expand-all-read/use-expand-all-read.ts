import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect } from "react";

import {
  groupPageOptions,
  toGroupPagesOptions,
} from "../../../../calendar-group-reads.utilities";
import { findGroupPages } from "../../../../group-pages-api.utilities";
import { readOpened } from "../../use-group-levels.utilities";

import type { GroupTree } from "../use-group-level-store/calendar-group-tree.types";
import type { UseOpenGroupReadsResult } from "../use-open-group-reads/use-open-group-reads.types";
import type {
  ExpandAllRead,
  UseExpandAllReadResult,
} from "./use-expand-all-read.types";

// 🧩 Hook

/**
 * Reads every level together, leaving each page where its group's own query finds it, and asks `want` to draw it.
 */
export function useExpandAllRead(
  tree: GroupTree | null,
  want: UseOpenGroupReadsResult["want"],
): UseExpandAllReadResult {
  // 🪝 Hooks
  const client = useQueryClient();
  const {
    error,
    mutateAsync: readEveryLevel,
    reset,
    variables,
  } = useMutation({
    mutationFn: async ({ depth, signal, tree: asked }: ExpandAllRead) => {
      const answered = await findGroupPages(client, asked.query, {
        ...toGroupPagesOptions(asked.query, { depth, page: 1, parents: [] }),
        signal,
      });

      for (const level of answered) {
        const { queryKey } = groupPageOptions(client, asked, {
          isEvents: false,
          page: 1,
          parent: level.parent,
        });

        client.setQueryData(queryKey, { events: [], levels: [level] });
        want(level.parent, { isEvents: false, page: 1 });
      }

      return answered;
    },
    networkMode: "always",
  });

  // 🏗 Setup

  // 💪 Handlers
  const expandAll = useCallback(
    async (depth: number, signal: AbortSignal): Promise<string[]> => {
      if (tree === null) {
        return [];
      }

      try {
        return readOpened(await readEveryLevel({ depth, signal, tree }));
      } catch {
        // The failure is the mutation's error, which the notice shows.
        return [];
      }
    },
    [readEveryLevel, tree],
  );

  const retry = useCallback((): void => {
    if (variables !== undefined && error !== null) {
      void expandAll(variables.depth, variables.signal);
    }
  }, [error, expandAll, variables]);

  // ♻️ Lifecycle
  // A failure belongs to the query it asked.
  useEffect(() => {
    reset();
  }, [reset, tree?.store.key]);

  // 🎁 Result
  return {
    error: variables?.signal.aborted === false ? error : null,
    expandAll,
    retry,
  };
}
