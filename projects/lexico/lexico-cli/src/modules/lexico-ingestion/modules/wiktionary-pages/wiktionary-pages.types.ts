// 🏷️ Types

/** A batch: words following the previous batch's last. */
export interface WiktionaryWordQuery extends WiktionaryWordRange {
  after?: string | undefined;
  limit?: number | undefined;
}

/** The stored words between two bounds, both included. */
export interface WiktionaryWordRange {
  end?: string | undefined;
  start?: string | undefined;
}
