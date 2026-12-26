// 🏷️ Types

/** What the `compare` command line reads into. */
export interface CompareCommandOptions {
  readonly base?: string;
  readonly config: string;
  readonly directories?: string[];
  readonly head?: string;
  readonly maximumCharacters?: string;
  /** `true` when `--output` named no file. */
  readonly output?: string | true;
}
