import type { ThreadKind } from "@codebase/affirmancy-core";

// 🏷️ Types

/** The flags `threads` takes. */
export interface ThreadsCommandOptions {
  /** Only threads of this kind. */
  readonly kind?: ThreadKind;

  /** How many threads at most; the default when absent. */
  readonly limit?: number;

  /** Only threads of the subject with this slug. */
  readonly subject?: string;
}
