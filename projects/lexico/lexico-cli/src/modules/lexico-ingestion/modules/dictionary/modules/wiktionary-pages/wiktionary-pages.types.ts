// 🏷️ Types

/** A batch of a range: the words after the last one of the batch before. */
export interface WiktionaryWordQuery extends WiktionaryWordRange {
  after?: string | undefined;
  limit?: number | undefined;
}

/** The stored words between two bounds, both included. */
export interface WiktionaryWordRange {
  end?: string | undefined;
  start?: string | undefined;
}
