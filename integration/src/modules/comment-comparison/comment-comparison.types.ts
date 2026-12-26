// 🏷️ Types

/** What one run of the command ended with. */
export interface CommentComparisonOutcome {
  /** What the process exits with. */
  exitCode: number;
  /** Lines to print. */
  lines: string[];
}

/** How the comment is written. */
export interface CommentWrite {
  body: string;
  /** Whether only an earlier comment is written to. */
  isUpdateOnly: boolean;
}

/** What one comparison is run with. */
export interface ComparisonArguments {
  /** Undefined for a tool that takes none. */
  baseline: FetchedBaseline | undefined;
  /** What the comment says was not measured; empty when all was. */
  note: string;
  pullRequest: string;
  tool: ComparisonTool;
}

/** Where `main` keeps a tool's baseline, and where it is downloaded to. */
export interface ComparisonBaseline {
  artifact: string;
  directory: string;
}

/** A run that has something to compare. */
export interface ComparisonRequest {
  /** Whether the leg's build, which sizes are read from, failed. */
  isBuildFailed: boolean;
  pullRequest: string;
  tool: ComparisonTool;
}

/** A tool whose comparison is commented. */
export interface ComparisonTool {
  /** The baseline sizes are compared with; absent for a tool without sizes. */
  baseline?: ComparisonBaseline;
  /** Whether it takes `--maximumCharacters`. */
  hasLimit: boolean;
  /** Whether it takes `--pullRequestUrl`. */
  hasLink: boolean;
  /** Whether it once wrote a section into the description. */
  hasOldSection: boolean;
  /** What the command is given. */
  name: string;
  /** The Nx target that writes the comparison. */
  target: string;
}

/** The latest baseline of `main`, or why there is none. */
export type FetchedBaseline =
  | { kind: "found"; url: string }
  | { kind: "none"; line: string; note: string };
