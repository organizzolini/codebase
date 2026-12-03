import type { ThreadViewFormat } from "@codebase/affirmancy-core";

// 🏷️ Types

/** The flags `thread` takes. */
export interface ThreadCommandOptions {
  /** The text to print: markdown unless JSON is asked for. */
  readonly format?: ThreadViewFormat;

  /** Also print the model messages of every step. */
  readonly messages?: boolean;
}
