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
    (
      reason: unknown,
      parents: readonly string[] = [],
      read?: FailedRead,
    ): void => {
      setFailure({
        error: toError(reason),
        key: latest.current.key,
        parents,
        read,
      });
    },
    [latest],
  );

  // An answer ends a failure only for the query asked, and only when it covers every parent the failure names.
  const clear = useCallback(
    (asked: string, parents: readonly string[]): void => {
      setFailure((kept) => {
        if (kept?.key !== asked) {
          return kept;
        }

        // A loop keeps the call stack flat; one parent the answer lacks keeps the failure.
        for (const parent of kept.parents) {
          if (!parents.includes(parent)) {
            return kept;
          }
        }

        return null;
      });
    },
    [],
  );

  // A retry reads again what failed for the parents still open, in the one read it was, and names them.
  const retry = useCallback(
    (open: ReadonlySet<string>, reads: GroupLevelRetries): string[] => {
      if (failure?.key !== latest.current.key) {
        return [];
      }

      const { read } = failure;
      const parents = failure.parents.filter(
        (parent) => parent === TOP_LEVEL || open.has(parent),
      );

      if (read === undefined || parents.length === 0) {
        setFailure(null);

        return [];
      }

      askAgain(read, parents, reads);

      return parents;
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
  parents: readonly string[],
  reads: GroupLevelRetries,
): void {
  if (read.kind === "levels") {
    void reads.readParents(parents, read.depth, read.page);

    return;
  }

  for (const parent of parents) {
    void (read.kind === "page"
      ? reads.loadMore(parent)
      : reads.loadMoreEvents(parent));
  }
}
