// 🏷️ Types

import type { MeasurementResult } from "../measure/measure.types";
import type { EvaluatedLimit } from "../measure/modules/limits/limits.types";
import type {
  MeasureFormat,
  ResolvedCodometerConfiguration,
  RunMode,
} from "@codometer/input";
import type {
  ResolvedMarkdownDestination,
  RunDestinations,
} from "@codometer/output";

/** Options accepted by the compare run; a valueless flag arrives as `true`. */
export interface CompareRunOptions {
  base?: unknown;
  baseline?: unknown;
  baselineUrl?: unknown;
  config?: unknown;
  directory?: unknown;
  head?: unknown;
  markdown?: unknown;
  maximumCharacters?: unknown;
  output?: unknown;
  pullRequestUrl?: unknown;
}

/** What the configuration listing found, rendered and ready to print. */
export interface ConfigurationRun {
  configurationCount: number;
  document: string;
  rootError: string | undefined;
  unreadableCount: number;
}

/** Options accepted by the configuration listing run. */
export interface ConfigurationRunOptions {
  config?: string | undefined;
  directory?: string | undefined;
  format?: string | undefined;
  limits?: boolean | undefined;
}

/** What measuring one directory settled, for its host to log and print. */
export interface MeasuredDirectory {
  failed: boolean;
  /** A fault in the tool mid-run, kept beside what planning settled. */
  failure: Error | undefined;
  /** What failed the directory as plain lines; empty when it passed. */
  report: string;
  /** Undefined when the run was refused or faulted. */
  run: MeasurementRun | undefined;
  start: MeasurementStart;
}

/** What a measurement found, for its host to log. */
export interface MeasureFindings {
  breachCount: number;
  /** Breached limits that fail the run, whether or not this run enforces them. */
  failing: EvaluatedLimit[];
  failures: MeasurementResult["failures"];
  inputCount: number;
  stalePaths: string[];
  /** Breached limits that only warn. */
  warnings: EvaluatedLimit[];
}

/** How a measurement went and why it failed, once outputs are delivered. */
export interface MeasurementRun {
  failed: boolean;
  findings: MeasureFindings;
  /** What failed the run as plain lines; empty when it passed. */
  report: string;
}

/**
 * What planning a measurement settled, before anything is measured: the
 * configuration read, and either the plan to measure or why it was refused.
 */
export type MeasurementStart =
  | {
      configurationPath: string | undefined;
      plan: RunPlan;
      rejection: undefined;
    }
  | {
      configurationPath: string | undefined;
      plan: undefined;
      rejection: RunRejection;
    };

/** Arguments accepted when weighing what a run found. */
export interface ReportFindingsArguments {
  measurement: MeasurementResult;
  mode: RunMode;
  /** Destinations found not to hold the current output. Only ever non-empty
   * when the run was comparing, since nothing else reads a destination. */
  stalePaths: string[];
}

/** What a run needs after parsing: config, print, outputs, mode. */
export interface RunPlan {
  configuration: ResolvedCodometerConfiguration;
  /** Where the console's own badge block comes from, resolved independently
   * of `destinations.markdown` so it never depends on which `--output-*` flag
   * was passed. */
  consoleMarkdown: ResolvedMarkdownDestination | undefined;
  destinations: RunDestinations;
  format: MeasureFormat | undefined;
  mode: RunMode;
  /** Files codometer writes, left out of what it measures. */
  outputPaths: string[];
}

/** Why a run was refused: the input at fault and its reasons. */
export interface RunRejection {
  readonly kind: "command-line" | "configuration";
  readonly reasons: readonly string[];
}
