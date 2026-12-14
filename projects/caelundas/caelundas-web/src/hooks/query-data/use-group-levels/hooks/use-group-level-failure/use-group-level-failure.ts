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
 * Holds the failure of the last read that failed, and ends it once every parent it names has answered.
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

  // An answer ends a failure for the query asked, and strikes the parents it covers off the failure's; the last one ends it.
  const clear = useCallback(
    (asked: string, parents: readonly string[]): void => {
      setFailure((kept) => {
        if (kept?.key !== asked) {
          return kept;
        }

        const remaining: string[] = [];

        // A loop keeps the call stack flat.
        for (const parent of kept.parents) {
          if (!parents.includes(parent)) {
            remaining.push(parent);
          }
        }

        if (remaining.length === 0) {
          return null;
        }

        return remaining.length === kept.parents.length
          ? kept
          : { ...kept, parents: remaining };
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
