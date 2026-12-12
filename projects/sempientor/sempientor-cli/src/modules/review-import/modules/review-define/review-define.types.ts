// 🏷️ Types

/** The parsed `review-define` options; each is optional. */
export interface ReviewDefineCommandOptions {
  /** Approved candidates one request carries. */
  readonly batchSize?: number;

  /** The most approved candidates this run takes. */
  readonly limit?: number;
}
