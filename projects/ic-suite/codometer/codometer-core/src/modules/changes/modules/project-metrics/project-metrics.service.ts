import { existsSync, lstatSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { ReportsService } from "@codometer/output";
import { Injectable } from "@nestjs/common";

import { SourceScopeService } from "../../../measure/modules/source-scope/source-scope.service";
import { DestinationsService } from "../../../run/modules/destinations/destinations.service";
import { ReportService } from "../../../run/modules/report/report.service";
import { ROOT_PROJECT_NAME } from "../items/modules/projects/projects.constants";
import { ProjectsService } from "../items/modules/projects/projects.service";

import { REPORT_FILE_NAME } from "./project-metrics.constants";

import type {
  MeasureArguments,
  MeasurementResult,
} from "../../../measure/measure.types";
import type { Project } from "../items/modules/projects/projects.types";
import type { ChangedFile, ChangeSet } from "../snapshots/snapshots.types";
import type {
  MeasuredProjects,
  MeasureProjectsArguments,
  PreparedProject,
  ProjectOutcome,
  ProjectPair,
  ProjectTarget,
  SideArguments,
  WeighedProjects,
  WeighProjectsArguments,
} from "./project-metrics.types";
import type { ResolvedCodometerConfiguration } from "@codometer/input";
import type {
  CodometerReport,
  ProjectMetrics,
  ReportFailure,
  ReportTarget,
} from "@codometer/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Says what to measure of the projects a branch touched and shapes the measurements, and reads the bundle sizes their builds reported.
 */
@Injectable()
/* v8 ignore stop */
export class ProjectMetricsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurations: ConfigurationService,
    private readonly destinations: DestinationsService,
    private readonly projects: ProjectsService,
    private readonly reports: ReportService,
    private readonly savedReports: ReportsService,
    private readonly sourceScope: SourceScopeService,
  ) {}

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

  /** Why a project could not be measured, naming its configuration and no temporary folder. */
  private failureOf(
    changes: ChangeSet,
    target: ProjectTarget,
    error: unknown,
  ): MeasuredProjects["failures"][number] {
    const reason = error instanceof Error ? error.message : String(error);

    return {
      project: target.name,
      reason: this.scrub(changes, target, reason),
      subject: path.relative(changes.root, target.configurationPath),
    };
  }

  /** What both sides of a project could not measure, under its name. */
  private failuresOf(
    project: string,
    reports: (CodometerReport | undefined)[],
  ): MeasuredProjects["failures"] {
    const failures: MeasuredProjects["failures"] = [];

    for (const report of reports) {
      for (const { reason, subject } of report?.failures ?? []) {
        failures.push({ project, reason, subject });
      }
    }

    return failures;
  }

  /** The configuration that measures a project's source, or why it could not be loaded. */
  private async load(
    target: ProjectTarget,
  ): Promise<Error | { configuration: ResolvedCodometerConfiguration }> {
    try {
      const { configurationPath } = target;
      const loaded = await this.configurations.loadConfiguration({
        configurationPath,
      });

      return { configuration: this.sourceScope.narrow(loaded) };
    } catch (error: unknown) {
      return error instanceof Error ? error : new Error(String(error));
    }
  }

  /** Pairs each project of the after side with its folder before: where its marker was renamed from, else the same one. */
  private pairProjects(
    files: ChangedFile[],
    sides: { after: Project[]; before: Project[] },
    marker: string,
  ): ProjectPair[] {
    const renamedFrom = new Map<string, string>();

    for (const { after, before } of files) {
      if (
        after !== undefined &&
        before !== undefined &&
        path.matchesGlob(after, marker) &&
        path.matchesGlob(before, marker) &&
        path.posix.dirname(after) !== path.posix.dirname(before)
      ) {
        renamedFrom.set(path.posix.dirname(after), path.posix.dirname(before));
      }
    }

    const sources = new Set(renamedFrom.values());
    const stayed = new Set(
      sides.before.map(({ root }) => root).filter((root) => !sources.has(root)),
    );

    return sides.after.map((project) => ({
      after: project,
      before:
        renamedFrom.get(project.root) ??
        (stayed.has(project.root) ? project.root : undefined),
    }));
  }

  /** One side's report, naming no temporary folder. */
  private reportOf(
    changes: ChangeSet,
    target: ProjectTarget,
    measurement: MeasurementResult,
  ): CodometerReport {
    const report = this.reports.build(measurement);
    const failures: ReportFailure[] = [];

    for (const failure of report.failures) {
      failures.push({
        ...failure,
        reason: this.scrub(changes, target, failure.reason),
        subject: this.scrub(changes, target, failure.subject),
      });
    }

    return { ...report, failures };
  }

  /** Takes the temporary folders out of a sentence, leaving its paths relative to the project. */
  private scrub(
    { after, before }: ChangeSet,
    target: ProjectTarget,
    text: string,
  ): string {
    return [
      path.join(after.directory, target.root),
      path.join(before.directory, target.before ?? target.root),
      after.directory,
      before.directory,
    ].reduce(
      (scrubbed, directory) =>
        scrubbed
          .replaceAll(`${directory}${path.sep}`, "")
          .replaceAll(directory, "."),
      text,
    );
  }

  /**
   * The projects to measure: those a changed file sits in on either side. A file in no configured project is covered by the repository root.
   */
  private selectTargets(args: MeasureProjectsArguments): ProjectTarget[] {
    const { changes, configurationPath, settings } = args;
    const { configuration, marker } = settings.projects;
    const sides = {
      after: this.projects.list(changes.after, marker),
      before: this.projects.list(changes.before, marker),
    };
    const pairs = this.pairProjects(changes.files, sides, marker);
    const targets = new Map<string, ProjectTarget>();

    const cover = (pair: ProjectPair | undefined): void => {
      const root = pair?.after.root ?? ".";
      const own = path.join(changes.root, root, configuration);
      const target =
        pair && root !== "." && existsSync(own)
          ? {
              before: pair.before,
              configurationPath: own,
              name: pair.after.name,
              root,
            }
          : {
              before: ".",
              configurationPath,
              name: ROOT_PROJECT_NAME,
              root: ".",
            };

      targets.set(target.root, target);
    };

    for (const { after, before } of changes.files) {
      if (after !== undefined) {
        const holder = this.projects.locate(sides.after, after);
        cover(pairs.find((pair) => pair.after === holder));
      }

      if (before !== undefined) {
        const holder = this.projects.locate(sides.before, before);
        const pair =
          holder && pairs.find((each) => each.before === holder.root);

        // A deleted project's row says it is gone, so it gets no metrics.
        if (holder === undefined || pair !== undefined) {
          cover(pair);
        }
      }
    }

    return [...targets.values()].toSorted((left, right) =>
      left.name.localeCompare(right.name),
    );
  }

  /** How to measure one side of a project as `codometer measure` would, leaving out what it writes itself. */
  private sideArguments(args: SideArguments): MeasureArguments {
    const { changes, configuration, target } = args;
    const directory = path.join(args.side.directory, args.root);
    // Ignore files are read from the after side alone, so editing one is no change in the code.
    const excludeFrom = configuration.excludeFrom
      .map((file) => path.resolve(changes.after.directory, target.root, file))
      .filter(
        (file) => !lstatSync(file, { throwIfNoEntry: false })?.isSymbolicLink(),
      );
    const { destinations } = this.destinations.resolveDestinations({
      configuration,
      options: {},
      workingDirectory: directory,
    });

    return {
      commandDirectory: path.join(changes.root, target.root),
      configuration: { ...configuration, excludeFrom },
      outputPaths: this.destinations.listOutputPaths({
        destinations,
        workingDirectory: directory,
      }),
      workingDirectory: directory,
    };
  }

  /** How to measure both sides of a project, or why it cannot be. */
  private sidesOf(
    changes: ChangeSet,
    target: ProjectTarget,
    outcome: Awaited<ReturnType<ProjectMetricsService["load"]>>,
  ): PreparedProject["sides"] {
    if (outcome instanceof Error) {
      return outcome;
    }

    const { configuration } = outcome;
    const shared = { changes, configuration, target };

    try {
      return {
        after: this.sideArguments({
          ...shared,
          root: target.root,
          side: changes.after,
        }),
        before:
          target.before === undefined
            ? undefined
            : this.sideArguments({
                ...shared,
                root: target.before,
                side: changes.before,
              }),
      };
    } catch (error: unknown) {
      return error instanceof Error ? error : new Error(String(error));
    }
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

    const saved =
      baselineDirectory === undefined
        ? undefined
        : this.savedReports.read(path.join(baselineDirectory, relative));
    const targets = this.bytesOf(after, baselineDirectory === undefined);
    const before = saved && {
      failures: [],
      targets: this.bytesOf(saved, false),
    };
    const sizes: ProjectMetrics[] =
      targets.length > 0 || (before?.targets.length ?? 0) > 0
        ? [{ after: { failures: after.failures, targets }, before, project }]
        : [];

    return {
      failures: after.failures.map(({ reason, subject }) => ({
        project,
        reason,
        subject,
      })),
      sizes,
    };
  }

  // 🌎 Public Methods

  /** The touched projects, each with what its configuration says to measure on either side. */
  async prepare(args: MeasureProjectsArguments): Promise<PreparedProject[]> {
    const loaded = await Promise.all(
      this.selectTargets(args).map(async (target) => ({
        outcome: await this.load(target),
        target,
      })),
    );

    return loaded.map(({ outcome, target }) => ({
      sides: this.sidesOf(args.changes, target, outcome),
      target,
    }));
  }

  /** Turns what was measured into a row for each project, and what could not be measured. */
  shape(changes: ChangeSet, outcomes: ProjectOutcome[]): MeasuredProjects {
    const failures: MeasuredProjects["failures"] = [];
    const metrics: ProjectMetrics[] = [];

    for (const { measured, target } of outcomes) {
      try {
        if (!("after" in measured)) {
          throw measured.error;
        }

        const after = this.reportOf(changes, target, measured.after);
        const before =
          measured.before && this.reportOf(changes, target, measured.before);

        failures.push(...this.failuresOf(target.name, [before, after]));
        metrics.push({ after, before, project: target.name });
      } catch (error: unknown) {
        failures.push(this.failureOf(changes, target, error));
      }
    }

    return { failures, metrics };
  }

  /** Reads the bundle sizes of every project and of the repository root, from the reports builds left. */
  weigh(args: WeighProjectsArguments): WeighedProjects {
    const projects = new Map(
      [{ name: ROOT_PROJECT_NAME, root: "." }, ...args.projects].map(
        (project) => [project.root, project],
      ),
    );
    const weighed = [...projects.values()]
      .toSorted((left, right) => left.name.localeCompare(right.name))
      .map((project) => this.weighProject(args, project));

    return {
      failures: weighed.flatMap(({ failures }) => failures),
      sizes: weighed.flatMap(({ sizes }) => sizes),
    };
  }
}
