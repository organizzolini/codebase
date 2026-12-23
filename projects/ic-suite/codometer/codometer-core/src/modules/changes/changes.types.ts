// 🏷️ Types

/** What `report` reads. */
export interface ReportChangesArguments {
  /** The ref the branch left. */
  base: string;
  /** Holds the reports of an earlier build, for bundle sizes; undefined without one. */
  baselineDirectory: string | undefined;
  /** The configuration that declares `changes`. */
  configurationPath: string;
  /** The ref of the after side; the working tree when undefined. */
  head: string | undefined;
  /** Any folder of the repository. */
  workingDirectory: string;
}
