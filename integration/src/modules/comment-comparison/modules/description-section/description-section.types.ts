// 🏷️ Types

/** What removing the old section ended with. */
export interface DescriptionSectionOutcome {
  /** What the job ends with. */
  exitCode: number;
  /** Lines to print. */
  lines: string[];
}
