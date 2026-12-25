// 🏷️ Types

import type { MeasuredCallStacks } from "../../../call-stacks/call-stacks.types";

/** A project that could not be measured, and why. */
export interface SideFailure {
  readonly directory: string;
  readonly reason: string;
}

/** A side's call stacks, or the projects that could not be read. */
export type SideOutcome =
  | {
      /** The directories asked for that hold no project on this side. */
      readonly absent: readonly string[];
      readonly callStacks: MeasuredCallStacks;
    }
  | { readonly failures: readonly SideFailure[] };

/** What one side is asked to measure. */
export interface SideRequest {
  /** The workspace configuration file both sides are measured with. */
  readonly configurationPath: string;
  /** The workspace root holding that file, whose project files are read first. */
  readonly configurationRoot: string;
  /** Project directories to measure. Every project of the side when empty. */
  readonly directories: readonly string[];
  /** This side's workspace root. */
  readonly workspaceRoot: string;
}
