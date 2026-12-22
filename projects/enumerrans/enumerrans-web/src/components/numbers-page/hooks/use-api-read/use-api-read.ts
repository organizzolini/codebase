import { print } from "graphql";
import { use, useEffect, useRef as useReference, useState } from "react";
import { z } from "zod";

import { ResultsContext } from "../../numbers-page.constants";
import { queryApi, toError } from "../../numbers-page.utilities";

import type { UseApiReadResult } from "./use-api-read.types";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🧩 Hook

/**
 * Reads a typed document once for its variables, and again when they change. A page of results remembers its reads.
 */
export function useApiRead<TResult, TVariables extends Record<string, unknown>>(
  document: TypedDocumentNode<TResult, TVariables>,
  variables: TVariables,
): UseApiReadResult<TResult> {
  // 🪝 Hooks
  // Keyed by the variables it answers, so a read that is stale is not shown.
  const [answer, setAnswer] = useState<{
    data?: TResult;
    error?: Error;
    key: string;
  }>();

  // The latest variables, which the read takes once their key has changed.
  const latest = useReference(variables);
  const reads = use(ResultsContext)?.reads;

  // 🏗 Setup
  const key = JSON.stringify(variables);
  const isCurrent = answer?.key === key;

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    latest.current = variables;
  });
  useEffect(() => {
    let isWanted = true;

    const name = `${print(document)}${key}`;
    const read = reads?.get(name) ?? queryApi(document, latest.current);

    reads?.set(name, read);
    read.then(
      (data) => {
        if (isWanted) {
          setAnswer({ data: z.custom<TResult>().parse(data), key });
        }
      },
      (error: unknown) => {
        // A failed read is forgotten, so that it is asked again.
        reads?.delete(name);

        if (isWanted) {
          setAnswer({ error: toError(error), key });
        }
      },
    );

    return () => {
      isWanted = false;
    };
  }, [document, key, reads]);

  // 🎁 Result
  return {
    data: isCurrent ? answer.data : undefined,
    error: isCurrent ? answer.error : undefined,
    isLoading: !isCurrent,
  };
}
