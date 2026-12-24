import type { ReadAnswer, ReadFailure } from "../../query-read.types";

// 🏷️ Types

/** What the reads of one place have given, and what keeps it. */
export interface UseReadStateResult<TAnswer> {
  answer: ReadAnswer<TAnswer> | undefined;
  /** Rises with each retry, to read again. */
  attempt: number;
  failure: ReadFailure | undefined;
  /** Forgets the failure and asks again. */
  retry: () => void;
  setAnswer: (answer: ReadAnswer<TAnswer>) => void;
  setFailure: (failure: ReadFailure | undefined) => void;
}
