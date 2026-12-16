// 🏷️ Types

/** The parsed `review-define` options; each is optional. */
export interface ReviewDefineCommandOptions {
  /** Approved coinages one request carries. */
  readonly batchSize?: number;

  /** The most approved coinages this run takes. */
  readonly limit?: number;
}
