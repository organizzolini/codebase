// 🏷️ Types

import type { SyntaxFormat } from "@codebase/sempientor-core";

/** The parsed `syntax` options; each is optional. */
export interface SyntaxCommandOptions {
  /** The output format. */
  readonly format?: SyntaxFormat;

  /** Whether existing words stay in the ranking, marked; hidden by default. */
  readonly includeDictionary?: boolean;

  /** The language of the description. */
  readonly language?: string;

  /** How many candidates to show. */
  readonly limit?: number;
}
