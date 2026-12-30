// 🏷️ Types

import type { CodependixMeasurement } from "@codependix/interface";

/** A comparison's `--projects` and `--tags`, as typed. */
export interface ProjectSelection {
  readonly projects?: string | undefined;
  readonly tags?: string | undefined;
}

/** One selection entry and the project folders it names. */
export interface SelectionMatch {
  readonly entry: string;
  readonly roots: readonly string[];
}

/** A side's measurement or matches, or why it could not be read. */
export type SideOutcome =
  | {
      /** Names the graph and project that could not be read. */
      readonly failure: string;
    }
  | { readonly matches: readonly SelectionMatch[] }
  | { readonly measurement: CodependixMeasurement };

/** What one side is asked to measure, or to select. */
export interface SideRequest {
  /** The configuration file both sides are measured under. */
  readonly configurationPath: string;
  /** Project directories to cover. Every project of the side when absent. */
  readonly directories?: readonly string[] | undefined;
  /** This side's configuration, for the projects the other lacks. */
  readonly ownConfigurationPath?: string | undefined;
  /** Asks only which folders this names, measuring nothing. */
  readonly selection?: ProjectSelection | undefined;
  /** This side's workspace root. */
  readonly workspaceRoot: string;
}
