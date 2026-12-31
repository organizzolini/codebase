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
  /** Project folders to measure. Every project of the side when undefined. */
  readonly directories?: readonly string[] | undefined;
  readonly projectConfigurationPath: string;
  /** Whether to list the glossaries of the projects not measured. */
  readonly shouldListOthers?: boolean | undefined;
  /** This side's workspace root. */
  readonly workspaceRoot: string;
}
