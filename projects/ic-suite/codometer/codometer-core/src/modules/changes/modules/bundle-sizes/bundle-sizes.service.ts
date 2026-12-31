import { existsSync } from "node:fs";
import path from "node:path";

import { ReportsService } from "@codometer/output";
import { Injectable } from "@nestjs/common";

import {
  explainMissingReport,
  REPORT_NOT_NAMED_REASON,
  UNREADABLE_BASELINE_REASON,
} from "./bundle-sizes.constants";
import { UNREADABLE_CONFIGURATION_REASON } from "./modules/report-locations/report-locations.constants";

import type {
  SavedReport,
  WeighedProjects,
  WeighProjectsArguments,
} from "./bundle-sizes.types";
import type { ProjectReports } from "./modules/project-reports/project-reports.types";
import type {
  ChangeFailure,
  CodometerReport,
  ReportTarget,
} from "@codometer/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Reads the bundle sizes builds reported, beside a baseline's.
 */
@Injectable()
/* v8 ignore stop */
export class BundleSizesService {
  // 🏗 Dependency Injection

  constructor(private readonly savedReports: ReportsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Keeps the metrics that count bytes, all of them or only the breached ones. */
  private bytesOf(
    report: CodometerReport,
    onlyBreached: boolean,
  ): ReportTarget[] {
    return report.targets.flatMap((target) => {
      const metrics = target.metrics.filter(
        (metric) =>
          metric.unit === "bytes" &&
          (!onlyBreached || metric.limits.some((limit) => limit.breached)),
      );

      return metrics.length > 0 ? [{ ...target, metrics }] : [];
    });
  }

  /** Why a report has nothing to compare with, which would otherwise read as new. */
  private explainBaseline(
    { before, project }: ProjectReports,
    saved: SavedReport | undefined,
  ): ChangeFailure[] {
    if (saved === undefined) return this.explainUnknown(before, project);

    const reason =
      "the baseline report is not a codometer report, so sizes are not compared.";

    return saved.report ? [] : [{ project, reason, subject: saved.file }];
  }

  /** Why a project with no report to read has none, unless it had no sizes or nobody had to build it. */
  private explainMissing(
    root: string,
    { after, before, isTouched, project }: ProjectReports,
    saved: SavedReport | undefined,
  ): ChangeFailure[] {
    const { file, problem } = after;

    if (problem !== undefined) return [{ project, ...problem }];

    if (file !== undefined && existsSync(path.resolve(root, file))) {
      const reason = "is not a codometer report, so its sizes are not shown.";

      return [{ project, reason, subject: file }];
    }

    if (!isTouched) return [];

    if (!(saved?.report && this.bytesOf(saved.report, false).length > 0)) {
      return this.explainUnknown(before, project);
    }

    return [
      file === undefined
        ? { project, reason: REPORT_NOT_NAMED_REASON, subject: saved.file }
        : {
            project,
            reason: explainMissingReport(
              saved.file === file ? undefined : saved.file,
            ),
            subject: file,
          },
    ];
  }

  /** Says a configuration before the branch that could not tell where the baseline's report is. */
  private explainUnknown(
    { problem }: ProjectReports["before"],
    project: string,
  ): ChangeFailure[] {
    // One of the top configuration says all, and is the same for every project.
    if (problem?.project !== undefined) return [{ project, ...problem }];

    return problem?.reason === UNREADABLE_CONFIGURATION_REASON
      ? [
          {
            project,
            reason: UNREADABLE_BASELINE_REASON,
            subject: problem.subject,
          },
        ]
      : [];
  }

  /** The baseline's report of a project, where the project was or where it is now. */
  private readSaved(
    baselineDirectory: string | undefined,
    { after, before }: ProjectReports,
  ): SavedReport | undefined {
    if (baselineDirectory === undefined) return undefined;

    // One kept outside the repository has no place in a baseline.
    const file = [before.file, after.file].find(
      (each) =>
        each !== undefined &&
        !each.startsWith("../") &&
        existsSync(path.join(baselineDirectory, each)),
    );

    return file === undefined
      ? undefined
      : {
          file,
          report: this.savedReports.read(path.join(baselineDirectory, file)),
        };
  }

  /** The bytes one project's build reported, beside what the baseline's did. */
  private weighProject(
    { baselineDirectory, root }: WeighProjectsArguments,
    reports: ProjectReports,
  ): WeighedProjects {
    const { after: location, project } = reports;
    const saved = this.readSaved(baselineDirectory, reports);
    const after =
      location.file === undefined
        ? undefined
        : this.savedReports.read(path.resolve(root, location.file));

    if (after === undefined) {
      return { failures: this.explainMissing(root, reports, saved), sizes: [] };
    }

    const baselineFailures = this.explainBaseline(reports, saved);
    const isUnknown =
      baselineDirectory === undefined ||
      location.file?.startsWith("../") === true ||
      baselineFailures.length > 0;
    const targets = this.bytesOf(after, isUnknown);
    const before = saved?.report && {
      failures: [],
      targets: this.bytesOf(saved.report, false),
    };

    return {
      failures: [
        ...baselineFailures,
        ...after.failures.map(({ reason, subject }) => ({
          project,
          reason,
          subject,
        })),
      ],
      sizes:
        targets.length > 0 || (before?.targets.length ?? 0) > 0
          ? [
              {
                after: { failures: after.failures, targets },
                before,
                isBaselineUnknown: isUnknown,
                project,
              },
            ]
          : [],
    };
  }

  // 🌎 Public Methods

  /** Reads the bundle sizes of each project, from the reports builds left. */
  weigh(args: WeighProjectsArguments): WeighedProjects {
    const weighed = args.reports.map((reports) =>
      this.weighProject(args, reports),
    );

    return {
      failures: weighed.flatMap(({ failures }) => failures),
      sizes: weighed.flatMap(({ sizes }) => sizes),
    };
  }
}
