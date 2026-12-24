// 🏷️ Types

/** What a read holds: its data or its error, or neither yet. */
export interface QueryReading<TAnswer> {
  /** The answer, or the last page's until it comes. */
  data: TAnswer | undefined;
  /** What the read failed with, once it has. */
  error: Error | undefined;
  /** Whether the read for what is asked has yet to come. */
  isLoading: boolean;
  /** Asks a failed read again. */
  retry: () => void;
}

/** What the last successful read answered, and for what. */
export interface ReadAnswer<TAnswer> {
  data: TAnswer;
  /** What was asked. */
  key: string;
  /** What was asked, without its page. */
  scope: string;
}

/** What a read's answer depends on. */
export interface ReadAsked {
  /** The metrics headings are read with. */
  metrics?: readonly string[];
  /** The level's own page. */
  page: number;
  path: readonly string[];
  /** What the query asks of an API, apart from its page. */
  request: string;
  size: number;
}

/** What the last failed read failed with. */
export interface ReadFailure {
  /** As thrown, which need not be an Error. */
  error: unknown;
  /** What was asked. */
  key: string;
}
