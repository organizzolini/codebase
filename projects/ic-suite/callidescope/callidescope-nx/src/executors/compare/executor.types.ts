// 🏷️ Types

/** Options the compare executor accepts; Nx makes a number of a digit-only value. */
export interface CompareExecutorOptions {
  readonly base?: number | string | undefined;
  readonly configuration: string;
  readonly head?: number | string | undefined;
  readonly maximumCharacters?: number | string | undefined;
  readonly output?: string | undefined;
  /** The one project compared; every affected project when undefined. */
  readonly projectDirectory?: string | undefined;
}

/** What one run compares. */
export interface ComparisonSelection {
  base: string | undefined;
  configurationPath: string;
  directories: string[];
  head: string | undefined;
}
