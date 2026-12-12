// 🏷️ Types

/** The parsed `assay` options; each is optional. */
export interface AssayCommandOptions {
  /** Candidates a judging request carries. */
  readonly judgeBatchSize?: number;

  /** The most pending candidates meaning blocking takes in this run. */
  readonly limit?: number;

  /** The fewest corpus occurrences that attest a form. */
  readonly minimumOccurrences?: number;

  /** Similar senses the judge sees per candidate. */
  readonly neighbors?: number;

  /** The pending candidates to skip first. */
  readonly offset?: number;
}
