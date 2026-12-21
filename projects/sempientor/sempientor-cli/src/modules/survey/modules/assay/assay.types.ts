// 🏷️ Types

/** The parsed `assay` options; each is optional. */
export interface AssayCommandOptions {
  /** Readings a judging request carries. */
  readonly judgeBatchSize?: number;

  /** The most readings this invocation processes across the phases. */
  readonly limit?: number;
}
