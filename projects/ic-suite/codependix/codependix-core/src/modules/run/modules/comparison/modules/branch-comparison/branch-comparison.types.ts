// 🏷️ Types

/** Which two refs to compare, and what of them. */
export interface CompareReferencesArguments {
  /** The ref the branch left, `main` or `origin/main` by default. */
  readonly base?: string | undefined;
  /** The configuration file both sides are measured under. */
  readonly configurationPath: string;
  /** Project directories to cover, under the working directory; none covers all. */
  readonly directories: readonly string[];
  /** The ref compared, the working tree by default. */
  readonly head?: string | undefined;
  readonly workingDirectory: string;
}
