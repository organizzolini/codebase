// 🏷️ Types

/** What a read holds: its data or its error, or neither yet. */
export interface UseApiReadResult<TResult> {
  /** The answer, once the read for the current variables has come. */
  data: TResult | undefined;
  /** What the read failed with, once it has. */
  error: Error | undefined;
  /** Whether the read for the current variables has yet to come. */
  isLoading: boolean;
}
