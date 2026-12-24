// 🏷️ Types

import type {
  CodometerReport,
  CodometerSeverity,
  MetricUnit,
  ReportFailure,
} from "@codometer/interface";

/** The two sides of one project; a side with no report is undefined. */
export interface CompareArguments {
  after: CodometerReport | undefined;
  before: CodometerReport | undefined;
  project: string;
}

/** One measured metric and its limits; unfiltered by unit. */
export interface ComparedMetric {
  /**
   * The severity of the worst breached limit, if any.
   *
   * `undefined` for no breach, else `"warn"` or `"fail"`.
   */
  breach: MetricSeverity | undefined;
  /**
   * True when the target's globs matched no files.
   *
   * Read from the report, since a target matching nothing clears every limit against it.
   */
  empty: boolean;
  /** What the row is called in the table: the written label, else its target. */
  label: string;
  /**
   * The enforced limit, absent where nothing limits the metric.
   *
   * The lowest `fail` limit, else the lowest `warn`.
   */
  limit: number | undefined;
  /**
   * The metric's name, the key it joins to its baseline on.
   *
   * Stable by construction, so it never reads as remove plus add.
   */
  name: string;
  /** What `value` is denominated in, so a renderer can format it correctly. */
  unit: MetricUnit;
  value: number;
}

/** Rows, plus failed inputs and limits that rows alone would hide. */
export interface MetricCollection {
  failures: ProjectFailure[];
  rows: MetricRow[];
}

/** A metric with its measuring project and baseline. */
export interface MetricRow extends ComparedMetric {
  baseValue: number | undefined;
  /** False when this run did not rebuild the project, so the baseline stands in. */
  measured: boolean;
  project: string;
  /** True when the baseline had this metric and the current run does not. */
  removed: boolean;
}

/** How hard a breached limit lands: advisory, or fatal. */
export type MetricSeverity = CodometerSeverity;

/** A failed project run; an `input` failure omits that input's rows. */
export interface ProjectFailure extends ReportFailure {
  project: string;
}
