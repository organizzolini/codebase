// 🏷️ Types

/** Arguments for hashing what a build measure reads beside its own source. */
export interface ListWeighedInputsArguments {
  /** What it weighs, as globs from the workspace root. */
  readonly globs: readonly string[];
  /** The projects in its folder, whose source its report counts. */
  readonly nested: readonly string[];
  /** The JSON it writes, from the workspace root. */
  readonly report: string | undefined;
}
