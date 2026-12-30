import { existsSync } from "node:fs";
import path from "node:path";

import { ReportsService } from "@codometer/output";
import { Injectable } from "@nestjs/common";

import { ROOT_PROJECT_NAME } from "../projects/projects.constants";

import { REPORT_FILE_NAME } from "./bundle-sizes.constants";

import type { Project } from "../projects/projects.types";
import type {
  WeighedProjects,
  WeighProjectsArguments,
} from "./bundle-sizes.types";
import type {
  CodometerReport,
  ProjectMetrics,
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

  /** The bytes one project's build reported, beside what the baseline's did. */
  private weighProject(
    args: WeighProjectsArguments,
    { name: project, root }: Project,
  ): WeighedProjects {
    const { baselineDirectory } = args;
    const relative = path.posix.join(root, REPORT_FILE_NAME);
    const location = path.join(args.root, relative);
    const after = this.savedReports.read(location);

    // A project nothing built has no report, which is no failure.
    if (after === undefined) {
      return {
        failures: existsSync(location)
          ? [
              {
                project,
                reason:
                  "is not a codometer report, so its sizes are not shown.",
                subject: relative,
              },
            ]
          : [],
        sizes: [],
      };
    }

    const baseline =
      baselineDirectory && path.join(baselineDirectory, relative);
    const saved = baseline ? this.savedReports.read(baseline) : undefined;
    // Compared with nothing, so said, or the bundle would read as new.
    const unreadable =
      saved === undefined && baseline !== undefined && existsSync(baseline)
        ? [
            {
              project,
              reason:
                "the baseline report is not a codometer report, so sizes are not compared.",
              subject: relative,
            },
          ]
        : [];
    const targets = this.bytesOf(
      after,
      baselineDirectory === undefined || unreadable.length > 0,
    );
    const before = saved && {
      failures: [],
      targets: this.bytesOf(saved, false),
    };
    const sizes: ProjectMetrics[] =
      targets.length > 0 || (before?.targets.length ?? 0) > 0
        ? [{ after: { failures: after.failures, targets }, before, project }]
        : [];

    return {
      failures: [
        ...unreadable,
        ...after.failures.map(({ reason, subject }) => ({
          project,
          reason,
          subject,
        })),
      ],
      sizes,
    };
  }

  // 🌎 Public Methods

  /** Reads the bundle sizes of every project and of the repository root, from the reports builds left. */
  weigh(args: WeighProjectsArguments): WeighedProjects {
    const projects = new Map(
      [{ name: ROOT_PROJECT_NAME, root: "." }, ...args.projects].map(
        (project) => [project.root, project],
      ),
    );
    const weighed = [...projects.values()]
      .filter(({ root }) => args.only === undefined || root === args.only)
      .toSorted((left, right) => left.name.localeCompare(right.name))
      .map((project) => this.weighProject(args, project));

    return {
      failures: weighed.flatMap(({ failures }) => failures),
      sizes: weighed.flatMap(({ sizes }) => sizes),
    };
  }
}
