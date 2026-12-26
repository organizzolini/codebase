// 🏷️ Types

/** What the `compare` command line reads into. */
export interface CompareCommandOptions {
  readonly base?: string;
  readonly head?: string;
  readonly maximumCharacters?: string;
  readonly output?: string;
  readonly projectConfigurationPath: string;
}
