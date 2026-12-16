// 🏷️ Types

import type { TraceArguments, TraceOutcome } from "../../callidescope.types";
import type { CallidescopeCommandOptions } from "@callidescope/input";
import type {
  CallGraphResult,
  CallidescopeOutputFormat,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
  RunMode,
} from "@callidescope/interface";

/** What a run is asked to deliver once it has traced. */
export interface DeliverArguments {
  readonly outcome: TraceOutcome;
  readonly prepared: PreparedRun;
}

/** What delivering a traced run produced. */
export interface Delivery {
  /** The report the run prints, in the format it was asked for. */
  readonly report: string;
  /** Destinations a check found out of date, or none when nothing was compared. */
  readonly stalePaths: readonly string[];
}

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

/** Arguments for rendering one result as markdown or mermaid. */
export interface RenderMarkdownArguments {
  readonly format: CallidescopeOutputFormat;
  readonly projectLimits: ProjectLimitsLookup;
  readonly result: CallGraphResult;
}
