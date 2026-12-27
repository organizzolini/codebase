// 🏷️ Types

/** What comparing the call stacks of two refs reads. */
export interface CompareReferencesArguments {
  /** The ref the branch left; origin's default, else `main`, when undefined. */
  readonly base?: string | undefined;
  /** The workspace configuration file, relative to `workingDirectory`. */
  readonly configurationPath: string;
  /** Project directories to compare. Every project of each side when empty. */
  readonly directories: readonly string[];
  /** The ref of the after side; the working tree when undefined. */
  readonly head?: string | undefined;
  /** Compared beside `directories` on each side that traces them; on neither side is no error. */
  readonly optionalDirectories?: readonly string[] | undefined;
  /** The workspace root, anywhere inside a repository. */
  readonly workingDirectory: string;
}
