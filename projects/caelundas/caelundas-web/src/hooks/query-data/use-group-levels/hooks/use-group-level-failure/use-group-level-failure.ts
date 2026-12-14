import { useCallback, useState } from "react";

import { TOP_LEVEL } from "../../use-group-levels.constants";
import { toError } from "../../use-group-levels.utilities";

import type {
  FailedRead,
  GroupLevelFailure,
  GroupLevelRetries,
  UseGroupLevelFailureOptions,
  UseGroupLevelFailureResult,
} from "./use-group-level-failure.types";

// 🧩 Hook

/**
 * Holds the failure of the last read that failed, and ends it when its own parent answers.
 */
export function useGroupLevelFailure(
  options: UseGroupLevelFailureOptions,
): UseGroupLevelFailureResult {
  const { latest } = options;

  // 🪝 Hooks
  const [failure, setFailure] = useState<GroupLevelFailure | null>(null);

  // 🏗 Setup

  // 💪 Handlers
  const fail = useCallback(
    (reason: unknown, parent?: string, read?: FailedRead): void => {
      setFailure({
        error: toError(reason),
        key: latest.current.key,
        parent,
        read,
      });
    },
    [latest],
  );

  // An answer ends only the failure of its own parent, and only while the query is the one asked.
  const clear = useCallback((asked: string, parent: string): void => {
    setFailure((kept) =>
      kept?.key === asked && kept.parent === parent ? null : kept,
    );
  }, []);

  // A retry reads again what failed, unless its group has since been closed, and says which parent it read.
  const retry = useCallback(
    (
      open: ReadonlySet<string>,
      reads: GroupLevelRetries,
    ): string | undefined => {
      if (failure?.key !== latest.current.key) {
        return undefined;
      }

      const { parent, read } = failure;

      if (
        parent === undefined ||
        read === undefined ||
        (parent !== TOP_LEVEL && !open.has(parent))
      ) {
        setFailure(null);

        return undefined;
      }

      askAgain(read, parent, reads);

      return parent;
    },
    [failure, latest],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { clear, fail, failure, retry };
}

// 🔏 Private Functions

/**
 * Asks again the read that failed, of the kind it was.
 */
function askAgain(
  read: FailedRead,
  parent: string,
  reads: GroupLevelRetries,
): void {
  if (read.kind === "levels") {
    void reads.expandAll(parent, read.depth);
  } else if (read.kind === "page") {
    void reads.loadMore(parent);
  } else {
    void reads.loadMoreEvents(parent);
  }
}
