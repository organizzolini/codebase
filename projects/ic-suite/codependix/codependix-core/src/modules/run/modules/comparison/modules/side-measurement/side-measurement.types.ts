// 🏷️ Types

import type { CodependixMeasurement } from "@codependix/interface";

/** A side's measurement, or why it could not be read. */
export type SideOutcome =
  | {
      /** Names the graph and project that could not be read. */
      readonly failure: string;
    }
  | { readonly measurement: CodependixMeasurement };

/** What one side is asked to measure. */
export interface SideRequest {
  /** The configuration file both sides are measured under. */
  readonly configurationPath: string;
  /** Project directories to cover. Every project of the side when empty. */
  readonly directories: readonly string[];
  /** This side's configuration, for the projects the other lacks. */
  readonly ownConfigurationPath?: string | undefined;
  /** This side's workspace root. */
  readonly workspaceRoot: string;
}
