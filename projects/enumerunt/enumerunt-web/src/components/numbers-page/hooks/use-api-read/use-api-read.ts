import { useEffect, useState } from "react";
import { z } from "zod";

import { queryApi } from "../../numbers-page.utilities";

import type { UseApiReadResult } from "./use-api-read.types";
import type { TypedDocumentNode } from "@graphql-typed-document-node/core";

// 🧩 Hook

/**
 * Reads a typed document once for its variables, and again when they change.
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

  // 🏗 Setup
  const key = JSON.stringify(variables);
  const isCurrent = answer?.key === key;

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    let isWanted = true;

    queryApi(document, z.custom<TVariables>().parse(JSON.parse(key))).then(
      (data) => {
        if (isWanted) setAnswer({ data, key });
      },
      (error: unknown) => {
        if (isWanted) {
          setAnswer({
            error: error instanceof Error ? error : new Error(String(error)),
            key,
          });
        }
      },
    );

    return () => {
      isWanted = false;
    };
  }, [document, key]);

  // 🎁 Result
  return {
    data: isCurrent ? answer.data : undefined,
    error: isCurrent ? answer.error : undefined,
    isLoading: !isCurrent,
  };
}
