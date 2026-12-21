import { useCallback, useState } from "react";

import { toError } from "../../use-group-levels.utilities";
import { TOP_LEVEL } from "../use-group-level-store/calendar-group-tree.constants";

import { NONE_FAILED } from "./use-group-level-failure.constants";
import { askAgain } from "./use-group-level-failure.utilities";

import type {
  FailedParents,
  GroupLevelRetries,
  KeptFailure,
  UseGroupLevelFailureOptions,
  UseGroupLevelFailureResult,
} from "./use-group-level-failure.types";

// 🧩 Hook

/**
 * Holds a failed read's error and failed parents for the query it failed for, until they answer or are asked again.
 */
export function useGroupLevelFailure(
  options: UseGroupLevelFailureOptions,
): UseGroupLevelFailureResult {
  const { key, latest } = options;

  // 🪝 Hooks
  const [tracked, setTracked] = useState(key);
  const [kept, setKept] = useState<KeptFailure>({
    failed: NONE_FAILED,
    failure: null,
    key,
  });

  // 🏗 Setup
  // A query returned to starts with nothing failed, as its tree does, so an old failure never shows again.
  if (tracked !== key) {
    setTracked(key);
    setKept({ failed: NONE_FAILED, failure: null, key });
  }

  const current =
    kept.key === key ? kept : { failed: NONE_FAILED, failure: null, key };
  const { failed, failure } = current;

  // 💪 Handlers
  const fail = useCallback(
    (asked: string, reason: unknown, named: FailedParents): void => {
      const error = toError(reason);

      setKept((previous) => {
        const base = previous.key === asked ? previous.failed : NONE_FAILED;

        return {
          failed: new Set([...base, ...named.parents]),
          failure: { error, key: asked, ...named },
          key: asked,
        };
      });
    },
    [],
  );

  // Parents whose read is asked again leave the failed set at once, before the answer.
  const forgetFailed = useCallback(
    (asked: string, parents: readonly string[]) => {
      setKept((previous) => {
        if (previous.key !== asked) {
          return previous;
        }

        const ids = new Set(previous.failed);
        let removed = false;

        // A loop keeps the call stack flat.
        for (const parent of parents) {
          removed = ids.delete(parent) || removed;
        }

        return removed ? { ...previous, failed: ids } : previous;
      });
    },
    [],
  );

  // An answer ends a failure for the query asked, and strikes the parents it covers off the failure's; the last one ends it.
  const clear = useCallback(
    (asked: string, parents: readonly string[]): void => {
      setKept((previous) => {
        if (previous.failure?.key !== asked) {
          return previous;
        }

        const remaining: string[] = [];

        // A loop keeps the call stack flat.
        for (const parent of previous.failure.parents) {
          if (!parents.includes(parent)) {
            remaining.push(parent);
          }
        }

        if (remaining.length === 0) {
          return { ...previous, failure: null };
        }

        return remaining.length === previous.failure.parents.length
          ? previous
          : {
              ...previous,
              failure: { ...previous.failure, parents: remaining },
            };
      });
    },
    [],
  );

  // A retry reads again what failed for the parents still open, in the one read it was, and names them.
  const retry = useCallback(
    (reads: GroupLevelRetries): string[] => {
      if (failure?.key !== latest.current.key) {
        return [];
      }

      const { read } = failure;
      const open = new Set(latest.current.open);
      const parents = failure.parents.filter(
        (parent) => parent === TOP_LEVEL || open.has(parent),
      );

      if (read === undefined || parents.length === 0) {
        setKept((previous) => ({ ...previous, failure: null }));

        return [];
      }

      forgetFailed(latest.current.key, parents);
      askAgain(read, parents, reads);

      return parents;
    },
    [failure, latest, forgetFailed],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { clear, fail, failed, failure, forgetFailed, retry };
}
