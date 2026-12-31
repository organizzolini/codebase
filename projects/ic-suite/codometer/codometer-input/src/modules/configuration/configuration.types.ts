// 🏷️ Types

import type { FORMAT_NAMES } from "@codometer/interface";

/** Arguments accepted when loading a configuration file. */
export interface LoadConfigurationArguments {
  /** The configuration file, absolute or relative to the working directory. */
  configurationPath: string;
  /** Rereads the file and the TypeScript it imports, in a process outliving edits. */
  isFresh?: boolean | undefined;
}

/** Measure options. Each `--output-*` flag writes only its own destination. */
export interface MeasureCommandOptions {
  /** The comma-separated set of things to fail on, as it was written. */
  check?: string | true | undefined;
  config?: string | undefined;
  /** What to print to standard output, as it was written. */
  format?: string | undefined;
  /**
   * The glob array that replaces every configured input for this run, as
   * written. `undefined` when the flag was never passed at all.
   */
  inputs?: string[] | undefined;
  /**
   * The report's destination, as written: `true` for a bare flag, a string for a path.
   *
   * `undefined` when the flag was never passed.
   */
  outputJson?: string | true | undefined;
  /**
   * The markdown destination, as written: `true` for a bare flag, a string for a path.
   *
   * `undefined` when the flag was never passed.
   */
  outputMarkdown?: string | true | undefined;
}

/** What a run prints, derived from the `--format` list. */
export type MeasureFormat = (typeof FORMAT_NAMES)[number];

/** A parsed command line and every complaint found parsing it. */
export interface ModeSelection {
  errors: string[];
  mode: RunMode;
}

/** What a run gates on and writes, per `--output-*` flag. */
export interface RunMode {
  checksLimits: boolean;
  checksReports: boolean;
  checksWeigh: boolean;
  writesJson: boolean;
  writesMarkdown: boolean;
}
