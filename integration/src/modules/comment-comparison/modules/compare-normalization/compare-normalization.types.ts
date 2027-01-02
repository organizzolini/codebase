// 🏷️ Types

/** Refs to compare, and the longest the report may be. */
export interface CompareNormalizationArguments {
  readonly base: string;
  /** The ref compared; the working tree when undefined. */
  readonly head?: string | undefined;
  /** Any length when undefined. */
  readonly maximumCharacters?: number | undefined;
}

/** The command's flags, as typed. */
export interface CompareNormalizationOptions {
  readonly base: string;
  readonly head?: string;
  readonly maximumCharacters?: string;
  readonly output?: string;
}

/** What comparing found, and how it ended. */
export interface CompareNormalizationOutcome {
  /** 1 when any project's comparison failed. */
  readonly exitCode: number;
  /** Lines to print after the comparisons. */
  readonly lines: readonly string[];
  /** Empty when nothing changed, undefined when the limit is too small. */
  readonly markdown: string | undefined;
}
