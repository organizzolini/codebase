import { useEffect, useRef as useReference, useState } from "react";

import { queryApi, toError } from "../../numbers-page.utilities";

import { toReadResult } from "./use-api-read.utilities";

import type { ReadCache } from "../../numbers-page.types";
import type {
  ApiReadAnswer,
  ApiReadFailure,
  UseApiReadResult,
} from "./use-api-read.types";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🧩 Hook

/**
 * Reads a typed document for its variables. A cache remembers answers; another page keeps the last until its own arrives.
 */
export function useApiRead<TResult, TVariables extends Record<string, unknown>>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
  cache?: ReadCache<TResult>,
): UseApiReadResult<TResult> {
  // 🪝 Hooks
  const [answer, setAnswer] = useState<ApiReadAnswer<TResult>>();
  const [failure, setFailure] = useState<ApiReadFailure>();
  const [attempt, setAttempt] = useState(0);

  // The latest variables, which the read takes once their key has changed.
  const latest = useReference(variables);

  // 🏗 Setup
  const key = JSON.stringify(variables);
  // The query apart from its page: what a kept answer must share.
  const scope = JSON.stringify(variables, (name, part: unknown) =>
    name === "pagination" ? undefined : part,
  );
  const settled = cache?.get(key)?.data;
  const [asked, setAsked] = useState(key);

  // An old failure is forgotten as soon as another read is asked.
  if (asked !== key) {
    setAsked(key);
    setFailure(undefined);
  }

  // 💪 Handlers
  const retry = (): void => {
    setFailure(undefined);
    setAttempt((count) => count + 1);
  };

  // ♻️ Lifecycle
  useEffect(() => {
    latest.current = variables;
  });
  useEffect(() => {
    let isWanted = true;

    const read = cache?.get(key) ?? {
      promise: queryApi(document, latest.current),
    };

    cache?.set(key, read);
    read.promise.then(
      (data) => {
        read.data = data;

        if (isWanted) {
          setAnswer({ data, key, scope });
          setFailure(undefined);
        }
      },
      (error: unknown) => {
        // A failed read is forgotten, so that it is asked again.
        cache?.delete(key);

        if (isWanted) {
          setFailure({ error: toError(error), key });
        }
      },
    );

    return () => {
      isWanted = false;
    };
  }, [attempt, cache, document, key, scope]);

  // 🎁 Result
  return { ...toReadResult(answer, failure, { key, scope, settled }), retry };
}
