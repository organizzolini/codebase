import { useState } from "react";

import type { ReadAnswer, ReadFailure } from "../../query-read.types";
import type { UseReadStateResult } from "./use-read-state.types";

// 🧩 Hook

/**
 * The last answer and failure of the reads of one place, and how often it was retried.
 */
export function useReadState<TAnswer>(
  key: string,
): UseReadStateResult<TAnswer> {
  // 🪝 Hooks
  const [answer, setAnswer] = useState<ReadAnswer<TAnswer>>();
  const [failure, setFailure] = useState<ReadFailure>();
  const [attempt, setAttempt] = useState(0);
  const [asked, setAsked] = useState(key);

  // 🏗 Setup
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

  // 🎁 Result
  return { answer, attempt, failure, retry, setAnswer, setFailure };
}
