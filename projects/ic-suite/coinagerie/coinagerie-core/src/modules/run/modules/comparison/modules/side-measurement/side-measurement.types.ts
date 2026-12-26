// 🏷️ Types

import type { CoinagerieMeasurement } from "@coinagerie/interface";

/** A side's measurement, or why it could not be read. */
export type SideOutcome =
  | {
      /** Names the project that could not be read. */
      readonly failure: string;
    }
  | { readonly measurement: CoinagerieMeasurement };

/** What one side is asked to measure. */
export interface SideRequest {
  /** Project folders to measure. Every project of the side when empty. */
  readonly directories: readonly string[];
  readonly projectConfigurationPath: string;
  /** This side's workspace root. */
  readonly workspaceRoot: string;
}
