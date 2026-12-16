// 🏷️ Types

import type { TraceArguments, TraceOutcome } from "../../callidescope.types";
import type {
  CallidescopeCommandOptions,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
  RunMode,
} from "@callidescope/input";
import type {
  CallGraphResult,
  CallidescopeOutputFormat,
} from "@callidescope/interface";

/** A configuration file read into the arguments of one trace, or why it was refused. */
export type PlanResult =
  | { readonly failed: false; readonly trace: TraceArguments }
  | { readonly failed: true; readonly rejection: RunRejection };

/** Arguments for reading a configuration file into one trace. */
export interface PlanTraceArguments {
  /** The workspace configuration file, absolute or relative to `workspaceRoot`. */
  readonly configurationPath: string;
  /** Project directories to trace. Every project in the workspace when empty. */
  readonly directories: readonly string[];
  readonly workspaceRoot: string;
}

/** Arguments for reading a command line into one run. */
export interface PrepareArguments {
  readonly options: CallidescopeCommandOptions;
  /** Where the run was started: the workspace root, and what a relative `--config` is read from. */
  readonly workingDirectory: string;
}

/** What a command line resolved to, ready to trace. */
export interface PreparedRun {
  readonly configuration: ResolvedCallidescopeConfiguration;
  readonly format: CallidescopeOutputFormat;
  readonly mode: RunMode;
  /** The format as it was typed rather than as it resolved: an absent flag is part of what the run was asked for. */
  readonly requestedFormat: string | undefined;
  readonly trace: TraceArguments;
}

/** A command line read into one run, or why it was refused. */
export type PrepareResult =
  | { readonly failed: false; readonly prepared: PreparedRun }
  | { readonly failed: true; readonly rejection: RunRejection };

/** Arguments for rendering one result as markdown or mermaid. */
export interface RenderMarkdownArguments {
  readonly format: CallidescopeOutputFormat;
  readonly projectLimits: ProjectLimitsLookup;
  readonly result: CallGraphResult;
}

/** A rendered report, or why the run was refused before rendering anything. */
export type RenderResult =
  | { readonly failed: false; readonly report: string }
  | { readonly failed: true; readonly rejection: RunRejection };

/** Why a run was refused: which kind of mistake, and every reason at once. */
export interface RunRejection {
  readonly kind: "command-line" | "configuration";
  readonly reasons: readonly string[];
}

/** A traced run, ready to render and to sync. */
export interface TracedRunArguments {
  readonly outcome: TraceOutcome;
  readonly prepared: PreparedRun;
}
