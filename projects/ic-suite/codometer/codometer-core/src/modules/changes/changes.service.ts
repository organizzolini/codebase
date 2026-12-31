import { realpathSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import { SnapshotsService } from "@codebase/processes";

import {
  BEFORE_BRANCH_PREFIX,
  MissingChangesError,
  MissingComparedProjectError,
  NothingComparedError,
  SNAPSHOT_PREFIX,
} from "./changes.constants";
import { BranchMeasurementService } from "./modules/branch-measurement/branch-measurement.service";
import { BundleSizesService } from "./modules/bundle-sizes/bundle-sizes.service";
import { ProjectReportsService } from "./modules/bundle-sizes/modules/project-reports/project-reports.service";
import { ClassificationService } from "./modules/classification/classification.service";
import { ItemsService } from "./modules/items/items.service";
import { ProjectMetricsService } from "./modules/project-metrics/project-metrics.service";
import { ProjectsService } from "./modules/projects/projects.service";

import type {
  AssembleReportArguments,
  BranchReport,
  ReportChangesArguments,
  ReportScope,
} from "./changes.types";
import type { ListProjectsArguments } from "./modules/projects/projects.types";
import type { Branch } from "@codebase/processes";
import type { ResolvedCodometerChanges } from "@codometer/input";
import type {
  ChangeFailure,
  CodometerChangeReport,
  ReportFailure,
} from "@codometer/interface";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * What a branch changed.
 */
@Injectable()
/* v8 ignore stop */
export class ChangesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly branchMeasurement: BranchMeasurementService,
    private readonly bundleSizes: BundleSizesService,
    private readonly classification: ClassificationService,
    private readonly configurations: ConfigurationService,
    private readonly items: ItemsService,
    private readonly metrics: ProjectMetricsService,
    private readonly projects: ProjectsService,
    private readonly projectReports: ProjectReportsService,
    private readonly snapshots: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Makes the report out of what was found and measured, reading the last of the two sides. */
  private async assemble({
    args,
    branch,
    classified,
    configurationPath,
    outcomes,
    project,
    rootName,
    settings,
  }: AssembleReportArguments): Promise<CodometerChangeReport> {
    const { marker } = settings.projects;
    const search = { marker, rootName };
    const measured = this.metrics.collectMetrics(branch, outcomes);
    const baselineDirectory =
      args.baselineDirectory &&
      path.resolve(args.workingDirectory, args.baselineDirectory);
    const reports = await this.projectReports.list({
      baselineDirectory,
      branch,
      configurationPath,
      only: project,
      rootName,
      settings,
      touched: new Set([
        ...outcomes.map(({ target }) => target.root),
        ...this.projects.findTouched({ ...search, branch }),
      ]),
    });
    const weighed = this.bundleSizes.weigh({
      baselineDirectory,
      reports,
      root: branch.root,
    });

    return {
      failures: this.unique([
        ...this.attribute(branch, search, classified.failures),
        ...measured.failures,
        // Measuring the project already said why, but of the configuration now alone.
        ...weighed.failures.filter(
          ({ reason, subject }) =>
            reason.startsWith(BEFORE_BRANCH_PREFIX) ||
            !measured.failures.some((failure) => failure.subject === subject),
        ),
      ]),
      items: classified.items,
      metrics: measured.metrics,
      sizes: weighed.sizes,
      unlisted: classified.unlisted,
      unreadTypes: classified.unreadTypes,
    };
  }

  /** Puts each file that could not be read under the project holding it, after the branch or before. */
  private attribute(
    branch: Branch,
    search: ListProjectsArguments,
    failures: ReportFailure[],
  ): ChangeFailure[] {
    const after = this.projects.list(branch.after, search);
    const before = this.projects.list(branch.before, search);

    return failures.map(({ reason, subject }) => {
      const holder = branch.after.paths.includes(subject)
        ? this.projects.locate(after, subject)
        : this.projects.locate(before, subject);

      return { project: holder?.name ?? search.rootName, reason, subject };
    });
  }

  /** Both sides' changed paths, which both item searches must be given. */
  private changedPathsOf({ files }: Branch): string[] {
    const paths = new Set<string>();

    for (const { after, before } of files) {
      for (const each of [before, after]) {
        if (each !== undefined) {
          paths.add(each);
        }
      }
    }

    return [...paths];
  }

  /** Reads the top configuration, which must say what counts as a change, then writes out both sides. */
  private async openBranch(args: ReportChangesArguments): Promise<{
    branch: Branch;
    configurationPath: string;
    settings: ResolvedCodometerChanges;
  }> {
    const configurationPath = path.resolve(
      args.workingDirectory,
      args.configurationPath,
    );
    const { changes: settings } = await this.configurations.loadConfiguration({
      configurationPath,
    });

    if (settings === undefined) {
      throw new MissingChangesError(args.configurationPath);
    }

    const { base, head, workingDirectory } = args;
    const branch = this.snapshots.open({
      base,
      head,
      prefix: SNAPSHOT_PREFIX,
      workingDirectory,
    });

    return { branch, configurationPath, settings };
  }

  /** Refuses two sides with no project, or with none in the folder asked for. */
  private refuseNothing(
    { after, before }: Branch,
    marker: string,
    project: string | undefined,
  ): void {
    const folders = [...after.paths, ...before.paths]
      .filter((file) => path.matchesGlob(file, marker))
      .map((file) => path.posix.dirname(file));

    if (folders.length === 0) {
      throw new NothingComparedError(marker);
    }

    if (project !== undefined && !folders.includes(project)) {
      throw new MissingComparedProjectError(project, marker);
    }
  }

  /** What narrows the report to the one project asked for, if one was. Refuses a branch holding none. */
  private scope(
    branch: Branch,
    { project, workingDirectory }: ReportChangesArguments,
    marker: string,
  ): ReportScope {
    const rootName = this.projects.nameRoot(branch);

    if (project === undefined) {
      this.refuseNothing(branch, marker, project);

      return {
        changedPaths: this.changedPathsOf(branch),
        holds: undefined,
        project,
        rootName,
      };
    }

    const folder = path.resolve(realpathSync(workingDirectory), project);
    const named =
      path.relative(branch.root, folder).split(path.sep).join("/") || ".";
    const root = this.projects.findFolderNow({ branch, marker, root: named });

    this.refuseNothing(branch, marker, root);

    return {
      changedPaths: this.changedPathsOf(branch),
      holds: this.projects.buildHoldsFile({ branch, marker, root }),
      project: root,
      rootName,
    };
  }

  /** Says each failure once, since both sides of a project can fail the same way. */
  private unique(failures: ChangeFailure[]): ChangeFailure[] {
    return [
      ...new Map(
        failures.map((failure) => [JSON.stringify(failure), failure]),
      ).values(),
    ];
  }

  // 🌎 Public Methods

  /** Lists what the branch changed since it left `base`, and measures every touched project on both sides. */
  async report(args: ReportChangesArguments): Promise<BranchReport> {
    const opened = await this.openBranch(args);
    const { configurationPath, settings } = opened;

    // Everything is read inside, since both sides are gone once removed.
    try {
      const { branch } = opened;
      const { changedPaths, holds, project, rootName } = this.scope(
        branch,
        args,
        settings.projects.marker,
      );
      const search = { changedPaths, rootName, settings };
      const classified = this.classification.classify({
        after: this.items.find({ ...search, snapshot: branch.after }),
        before: this.items.find({ ...search, snapshot: branch.before }),
        branch,
        holds,
        settings,
      });
      const outcomes = await this.branchMeasurement.measure({
        branch,
        prepared: await this.metrics.prepare({
          branch,
          configurationPath,
          project,
          rootName,
          settings,
        }),
      });

      return {
        report: await this.assemble({
          args,
          branch,
          classified,
          configurationPath,
          outcomes,
          project,
          rootName,
          settings,
        }),
        types: settings.types,
      };
    } finally {
      this.snapshots.remove(opened.branch);
    }
  }
}
