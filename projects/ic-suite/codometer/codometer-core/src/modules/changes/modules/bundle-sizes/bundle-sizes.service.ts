import { existsSync } from "node:fs";
import path from "node:path";

import { ReportsService } from "@codometer/output";
import { Injectable } from "@nestjs/common";

import type {
  WeighedProjects,
  WeighProjectsArguments,
} from "./bundle-sizes.types";
import type { ReportLocation } from "./modules/report-locations/report-locations.types";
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

  /** What to say of a project with no report to read: a failure, unless nobody had to build it. */
  private explainMissing(
    { root, touched }: WeighProjectsArguments,
    { file: subject, project, root: folder }: ReportLocation,
    saved: CodometerReport | undefined,
  ): WeighedProjects {
    const isUnreadable = existsSync(path.resolve(root, subject));

    if (!isUnreadable && !(saved && this.bytesOf(saved, false).length > 0)) {
      return { failures: [], sizes: [], unweighed: [] };
    }

    if (!isUnreadable && !touched.has(folder)) {
      return { failures: [], sizes: [], unweighed: [project] };
    }

    const reason = isUnreadable
      ? "is not a codometer report, so its sizes are not shown."
      : "is missing though the baseline has it, so the project's bundle sizes are not shown. Build and measure the project first.";

    return {
      failures: [{ project, reason, subject }],
      sizes: [],
      unweighed: [],
    };
  }

  /** The bytes one project's build reported, beside what the baseline's did. */
  private weighProject(
    args: WeighProjectsArguments,
    location: ReportLocation,
  ): WeighedProjects {
    const { file: relative, project } = location;
    const after = this.savedReports.read(path.resolve(args.root, relative));
    // One kept outside the repository has no place in a baseline.
    const baseline =
      args.baselineDirectory && !relative.startsWith("../")
        ? path.join(args.baselineDirectory, relative)
        : undefined;
    const saved = baseline ? this.savedReports.read(baseline) : undefined;

    if (after === undefined) {
      return this.explainMissing(args, location, saved);
    }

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
      baseline === undefined || unreadable.length > 0,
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
      unweighed: [],
    };
  }

  // 🌎 Public Methods

  /** Reads the bundle sizes of each project, from the reports builds left. */
  weigh(args: WeighProjectsArguments): WeighedProjects {
    const weighed = args.locations.map((location) =>
      this.weighProject(args, location),
    );

    return {
      failures: weighed.flatMap(({ failures }) => failures),
      sizes: weighed.flatMap(({ sizes }) => sizes),
      unweighed: weighed.flatMap(({ unweighed }) => unweighed),
    };
  }
}
