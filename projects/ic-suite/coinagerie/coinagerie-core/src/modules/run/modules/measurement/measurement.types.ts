// 🏷️ Types

import type { ResolvedCoinagerieConfiguration } from "@coinagerie/input";

/** One project's configuration, and the words its code uses. */
export interface ReadProject {
  readonly configuration: ResolvedCoinagerieConfiguration;
  /** Sorted and de-duplicated. */
  readonly words: string[];
}
