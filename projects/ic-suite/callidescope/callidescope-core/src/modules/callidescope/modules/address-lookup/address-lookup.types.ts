// 🏷️ Types

import type { LocateOutcome } from "../../callidescope.types";
import type { RunRejection } from "../run/run.types";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";
import type { CallidescopeOutputFormat } from "@callidescope/interface";

/** A traced workspace, shared by the completion list and the lookup. */
export interface LocatedWorkspace {
  readonly configuration: ResolvedCallidescopeConfiguration;
  /** What the lookup prints, resolved from the command line and refused if unknown. */
  readonly format: CallidescopeOutputFormat;
  readonly located: LocateOutcome;
  readonly workspaceRoot: string;
}

/** A workspace traced for a lookup, or why the lookup was refused before tracing. */
export type LocateResult =
  | { readonly failed: false; readonly workspace: LocatedWorkspace }
  | { readonly failed: true; readonly rejection: RunRejection };

/** Arguments for matching an address against an already-traced workspace. */
export interface ResolveLocatedAddressArguments {
  readonly address: string;
  readonly workspace: LocatedWorkspace;
}
