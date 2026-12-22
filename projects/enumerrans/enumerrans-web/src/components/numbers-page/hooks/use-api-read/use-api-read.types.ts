// 🏷️ Types

/** What the last successful read answered, and for what. */
export interface ApiReadAnswer<TResult> {
  data: TResult;
  /** The variables answered. */
  key: string;
  /** The variables without their page. */
  scope: string;
}

/** What the last failed read failed with. */
export interface ApiReadFailure {
  error: Error;
  /** The variables asked. */
  key: string;
}

/** What a read holds: its data or its error, or neither yet. */
export interface UseApiReadResult<TResult> {
  /** The answer, or the last page's until it comes. */
  data: TResult | undefined;
  /** What the read failed with, once it has. */
  error: Error | undefined;
  /** Whether the read for the current variables has yet to come. */
  isLoading: boolean;
  /** Asks a failed read again. */
  retry: () => void;
}
