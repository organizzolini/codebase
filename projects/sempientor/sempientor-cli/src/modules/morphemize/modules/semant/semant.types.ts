// 🏷️ Types

import type { SemantFormat } from "@codebase/sempientor-core";

/** The parsed `semant` options; each is optional. */
export interface SemantCommandOptions {
  /** The output format. */
  readonly format?: SemantFormat;

  /** Whether an attested word answers from the dictionary. */
  readonly includeDictionary?: boolean;

  /** The language of the word. */
  readonly language?: string;

  /** How many readings of the word to explore. */
  readonly limit?: number;

  /** How many readings to skip first. */
  readonly offset?: number;
}
