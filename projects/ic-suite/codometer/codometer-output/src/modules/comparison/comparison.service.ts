import { Injectable } from "@nestjs/common";

import type {
  CompareArguments,
  ComparedMetric,
  MetricCollection,
  MetricRow,
  MetricSeverity,
} from "./comparison.types";
import type {
  CodometerReport,
  ReportLimit,
  ReportTarget,
} from "@codometer/interface";

/**
 * Joins one project's current report to its baseline. Metrics the run did not rebuild keep their baseline value, flagged unmeasured.
 *
 * Every metric is joined, not only bytes, and metrics without a limit are reported, never gated.
 */
@Injectable()
export class ComparisonService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds the row for a metric only the baseline knows. Verdicts are dropped, so this change is judged by its own numbers.
   */
  private buildBaselineRow(
    metric: ComparedMetric,
    project: string,
    removed: boolean,
  ): MetricRow {
    return {
      ...metric,
      baseValue: metric.value,
      breach: undefined,
      empty: false,
      measured: false,
      project,
      removed,
      value: removed ? 0 : metric.value,
    };
  }

  /** Builds the row for a metric this run measured. */
  private buildMeasuredRow(
    metric: ComparedMetric,
    baseline: ComparedMetric | undefined,
    project: string,
  ): MetricRow {
    return {
      ...metric,
      baseValue: baseline?.value,
      measured: true,
      project,
      removed: false,
    };
  }

  /**
   * The worst severity a metric breached: `fail` outranks `warn`, so a metric past both reads as failing.
   */
  private readBreach(
    limits: readonly ReportLimit[],
  ): MetricSeverity | undefined {
    const breached = limits.filter((limit) => limit.breached);

    if (breached.length === 0) return undefined;

    return breached.some((limit) => limit.severity === "fail")
      ? "fail"
      : "warn";
  }

  /** Names the baseline metrics belonging to an input this run failed on. */
  private readFailedMetricNames(
    after: CodometerReport | undefined,
    before: CodometerReport | undefined,
  ): Set<string> {
    const failed = new Set(
      after?.failures
        .filter((failure) => failure.kind === "input")
        .map((failure) => failure.subject),
    );
    const targets =
      before?.targets.filter((target) => failed.has(target.name)) ?? [];

    return new Set(
      targets.flatMap((target) => target.metrics.map((metric) => metric.name)),
    );
  }

  /**
   * The limit a metric is held to: the lowest `fail` limit, or else its lowest `warn` limit, so advice still reports a limit.
   */
  private readGoverningLimit(
    limits: readonly ReportLimit[],
  ): number | undefined {
    const failing = limits.filter((limit) => limit.severity === "fail");
    const governing = failing.length > 0 ? failing : limits;
    const values = governing.map((limit) => limit.value);

    return values.length === 0 ? undefined : Math.min(...values);
  }

  /** The first label any limit wrote, which names the row in the table. */
  private readLabel(limits: readonly ReportLimit[]): string | undefined {
    return limits.find((limit) => limit.label !== null)?.label ?? undefined;
  }

  /** Pulls every metric out of a report, where there is one. */
  private readMetrics(report: CodometerReport | undefined): ComparedMetric[] {
    return (
      report?.targets.flatMap((target) => this.readTargetMetrics(target)) ?? []
    );
  }

  /**
   * Pulls every metric a target produced out of it, labelled by its limit's name, else its own dotted name.
   */
  private readTargetMetrics(target: ReportTarget): ComparedMetric[] {
    return target.metrics.map((metric) => ({
      breach: this.readBreach(metric.limits),
      empty: target.empty,
      label: this.readLabel(metric.limits) ?? metric.name,
      limit: this.readGoverningLimit(metric.limits),
      name: metric.name,
      unit: metric.unit,
      value: metric.value,
    }));
  }

  // 🌎 Public Methods

  /**
   * Joins one project's two reports. A baseline metric is removed only if this run rebuilt the project and its input did not fail.
   */
  compare(args: CompareArguments): MetricCollection {
    const { after, before, project } = args;
    // Only the values are taken from the baseline. Whatever the run on `main`
    // could not measure is that run's problem and was reported there; repeating
    // it here would blame this change for it.
    const baseline = new Map(
      this.readMetrics(before).map((metric) => [metric.name, metric]),
    );
    const metrics = this.readMetrics(after);
    const failedNames = this.readFailedMetricNames(after, before);

    const rows = metrics.map((metric) =>
      this.buildMeasuredRow(metric, baseline.get(metric.name), project),
    );
    const seen = new Set(rows.map((row) => row.name));

    for (const [name, metric] of baseline) {
      if (seen.has(name)) continue;
      const removed = metrics.length > 0 && !failedNames.has(name);
      rows.push(this.buildBaselineRow(metric, project, removed));
    }

    return {
      failures: (after?.failures ?? []).map((failure) => ({
        ...failure,
        project,
      })),
      rows,
    };
  }
}
