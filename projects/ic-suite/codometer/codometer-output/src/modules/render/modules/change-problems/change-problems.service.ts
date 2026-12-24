import { Inject, Injectable } from "@nestjs/common";

import { RenderFormatService } from "../../../render-format/render-format.service";

import type { BreachedMetric } from "./change-problems.types";
import type {
  CodometerChangeReport,
  CodometerSeverity,
  ProjectMetrics,
  ReportMetric,
} from "@codometer/interface";

/** Renders the breached limits and failed measurements a reader must see first. */
@Injectable()
export class ChangeProblemsService {
  // 🏗 Dependency Injection

  constructor(
    @Inject(RenderFormatService)
    private readonly formatService: RenderFormatService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether a breach says more than the one already held for its metric. */
  private isFailOverWarn(
    breach: BreachedMetric,
    held: BreachedMetric | undefined,
  ): boolean {
    if (held === undefined) return true;

    return held.limit.severity === "warn" && breach.limit.severity === "fail";
  }

  /** A metric's worst breach: `fail` over `warn`, then the lowest limit. Undefined for none. */
  private readBreach(
    project: string,
    metric: ReportMetric,
  ): BreachedMetric | undefined {
    const [limit] = metric.limits
      .filter((candidate) => candidate.breached)
      .toSorted(
        (left, right) =>
          Number(left.severity === "warn") -
            Number(right.severity === "warn") || left.value - right.value,
      );

    return limit && { limit, metric, project };
  }

  /** Every breached metric once, the first project list to breach it worst speaking for it. */
  private readBreaches(projects: readonly ProjectMetrics[]): BreachedMetric[] {
    const breaches = new Map<string, BreachedMetric>();

    for (const { after, project } of projects) {
      for (const metric of after?.targets.flatMap((target) => target.metrics) ??
        []) {
        const breach = this.readBreach(project, metric);
        if (breach === undefined) continue;
        const key = JSON.stringify([project, metric.name]);
        if (this.isFailOverWarn(breach, breaches.get(key)))
          breaches.set(key, breach);
      }
    }

    return [...breaches.values()];
  }

  /** The lines for every breach of one severity. */
  private renderBreaches(
    breaches: readonly BreachedMetric[],
    severity: CodometerSeverity,
  ): string[] {
    const mark = severity === "fail" ? "❌" : "❗";

    return breaches
      .filter(({ limit }) => limit.severity === severity)
      .map(({ limit, metric, project }) => {
        const value = this.formatService.formatValue(metric.value, metric.unit);
        const allowed = this.formatService.formatValue(
          limit.value,
          metric.unit,
        );

        return this.renderLine(
          mark,
          [project, limit.label || metric.name],
          `${value}, over the limit of ${allowed}`,
        );
      });
  }

  /** One problem: what it is about, in code, then what is wrong. Empty parts are left out. */
  private renderLine(
    mark: string,
    names: readonly string[],
    said: string,
  ): string {
    const subjects = names
      .map((name) => this.formatService.formatCode(name))
      .filter((code) => code !== "")
      .join(" · ");

    return `> - ${mark} ${[subjects, said].filter((part) => part !== "").join(": ")}`;
  }

  // 🌎 Public Methods

  /** The caution block: breached `fail` limits, failures, then breached `warn` limits. */
  public renderProblems({
    failures,
    metrics,
    sizes,
  }: Pick<CodometerChangeReport, "failures" | "metrics" | "sizes">): string[] {
    // Sizes come first: what a build made speaks for a metric measured twice.
    const breaches = this.readBreaches([...sizes, ...metrics]);
    const lines = [
      ...this.renderBreaches(breaches, "fail"),
      ...failures.map(({ project, reason, subject }) =>
        this.renderLine(
          "❌",
          [project, subject],
          this.formatService.formatCode(reason),
        ),
      ),
      ...this.renderBreaches(breaches, "warn"),
    ];

    return lines.length === 0 ? [] : ["> [!CAUTION]", ...lines];
  }
}
