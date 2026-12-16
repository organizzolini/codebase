// 🏷️ Types

/** The parsed `review-export` options; the output file is required. */
export interface ReviewExportCommandOptions {
  /** Include coinages already decided, prefilled. */
  readonly includeDecided?: boolean;

  /** Include coinages whose deterministic assays have not all run. */
  readonly includePending?: boolean;

  /** The most coinages in the batch. */
  readonly limit?: number;

  /** Coinages to skip from the top of the ranking. */
  readonly offset?: number;

  /** The file the review is written to. */
  readonly output: string;

  /** Replace the output file if it already exists. */
  readonly overwrite?: boolean;
}
