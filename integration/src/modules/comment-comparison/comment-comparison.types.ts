// 🏷️ Types

/** The latest baseline of `main`, or why there is none. */
export type CodometerBaseline =
  | { kind: "found"; url: string }
  | { kind: "none"; line: string };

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
  tool: string;
}

/** What one comparison is run with. */
export interface ComparisonArguments {
  /** Undefined for a tool that takes none. */
  baseline: CodometerBaseline | undefined;
  pullRequest: string;
  tool: ComparisonTool;
}

/** A run that has something to compare. */
export interface ComparisonRequest {
  pullRequest: string;
  tool: ComparisonTool;
}

/** A tool whose comparison is commented. */
export interface ComparisonTool {
  /** Whether it takes `--pullRequestUrl` and `--maximumCharacters`. */
  hasLinkAndLimit: boolean;
  /** Whether it compares bundle sizes with `main`'s baseline. */
  isBaselineTaken: boolean;
  /** Whether it once wrote a section into the description. */
  isSectionLeft: boolean;
  /** What the command is given. */
  name: string;
  /** The Nx target that writes the comparison. */
  target: string;
}
