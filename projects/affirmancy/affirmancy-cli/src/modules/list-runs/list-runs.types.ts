import type { RunKind } from "@codebase/affirmancy-core";

// 🏷️ Types

/** The flags `list-runs` takes. */
export interface ListRunsCommandOptions {
  /** Only runs of this kind. */
  readonly kind?: RunKind;

  /** How many runs at most; the default when absent. */
  readonly limit?: number;

  /** Only runs of the subject with this slug. */
  readonly subject?: string;
}
