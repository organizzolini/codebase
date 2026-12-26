// 🏷️ Types

/** What the `compare` command line reads into. */
export interface CompareCommandOptions {
  readonly base?: string;
  readonly head?: string;
  readonly maximumCharacters?: string;
  /** `true` when `--output` named no file. */
  readonly output?: string | true;
  readonly projectConfigurationPath: string;
}
