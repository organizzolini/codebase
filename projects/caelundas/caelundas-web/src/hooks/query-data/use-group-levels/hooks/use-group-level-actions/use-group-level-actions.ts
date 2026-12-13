import { useCallback, useRef as useReference, useState } from "react";

import {
  readOpened,
  toError,
  toParents,
} from "../../use-group-levels.utilities";

import type { UseGroupLevelReadersResult } from "../use-group-level-readers/use-group-level-readers.types";
import type { UseGroupLevelStoreResult } from "../use-group-level-store/use-group-level-store.types";
import type { UseGroupLevelActionsResult } from "./use-group-level-actions.types";

// 🧩 Hook

/**
 * Gives a layout its reads on demand: every level beneath a parent at once, and the next page of a level.
 */
export function useGroupLevelActions(
  held: Pick<UseGroupLevelStoreResult, "key" | "latest">,
  readLevels: UseGroupLevelReadersResult["readLevels"],
): UseGroupLevelActionsResult {
  // 🪝 Hooks
  const [failure, setFailure] = useState<null | {
    error: Error;
    key: string;
  }>(null);
  const reading = useReference(new Set<string>());

  // 🏗 Setup
  const { key, latest } = held;

  // 💪 Handlers
  const fail = useCallback(
    (reason: unknown): void => {
      setFailure({ error: toError(reason), key: latest.current.key });
    },
    [latest],
  );

  const expandAll = useCallback(
    async (parent: string, depth: number): Promise<string[]> => {
      try {
        return readOpened(
          await readLevels({ depth, page: 1, parents: toParents(parent) }),
        );
      } catch (error_) {
        fail(error_);

        return [];
      }
    },
    [fail, readLevels],
  );

  const loadMore = useCallback(
    async (parent: string): Promise<void> => {
      const level = latest.current.store.levels.get(parent);

      const asked = `${latest.current.key}\n${parent}`;

      // One read of a level at a time: a second ask for the same page would answer the page after it.
      if (
        level === undefined ||
        level.page.page >= level.page.count ||
        reading.current.has(asked)
      ) {
        return;
      }

      reading.current.add(asked);

      try {
        await readLevels({
          depth: 1,
          page: level.page.page + 1,
          parents: toParents(parent),
        });
      } catch (error_) {
        fail(error_);
      } finally {
        reading.current.delete(asked);
      }
    },
    [fail, latest, readLevels],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    error: failure?.key === key ? failure.error : null,
    expandAll,
    fail,
    loadMore,
  };
}
