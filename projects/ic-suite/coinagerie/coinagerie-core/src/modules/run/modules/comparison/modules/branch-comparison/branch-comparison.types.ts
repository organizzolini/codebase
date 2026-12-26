// 🏷️ Types

/** Which two refs to compare, and what of them. */
export interface CompareReferencesArguments {
  /** The ref the branch left, `main` or `origin/main` by default. */
  readonly base?: string | undefined;
  /** Project folders from the working directory, as the head has them; all when empty. */
  readonly directories?: readonly string[] | undefined;
  /** The ref compared, the working tree by default. */
  readonly head?: string | undefined;
  /** Where each project holds its configuration, from its folder. */
  readonly projectConfigurationPath: string;
  /** The workspace root. */
  readonly workingDirectory: string;
}
