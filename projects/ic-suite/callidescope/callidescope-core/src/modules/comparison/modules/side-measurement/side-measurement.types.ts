// 🏷️ Types

import type { MeasuredCallStacks } from "../../../callidescope/modules/call-stacks/call-stacks.types";
import type { ComparedSide } from "../../comparison.types";
import type { Side } from "@codebase/processes";

/** What was read of a side. */
export interface MeasuredSide {
  /** The directories asked for that hold no project on this side. */
  readonly absent: readonly string[];
  readonly callStacks: MeasuredCallStacks;
  /** Declared entry-point addresses that named no callable here. */
  readonly unresolved: ComparedSide["unresolved"];
}

/** A side's call stacks, or why it could not be read. */
export type SideOutcome =
  | MeasuredSide
  | {
      /** Names the project that could not be read. */
      readonly failure: string;
    };

/** What one side is asked to measure. */
export interface SideRequest {
  /** Each renamed file's path after, to the one it has on this side. */
  readonly addressRenames: readonly (readonly [string, string])[];
  /** The workspace configuration file both sides are measured with. */
  readonly configurationPath: string;
  /** The workspace root holding that file, whose project files are read first. */
  readonly configurationRoot: string;
  /** Project directories to measure. Every project of the side when empty. */
  readonly directories: readonly string[];
  /** Each project's folder before the branch, to the one it has after. */
  readonly projectMoves: readonly (readonly [string, string | undefined])[];
  readonly side: Side;
  /** This side's workspace root. */
  readonly workspaceRoot: string;
}
