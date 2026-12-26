import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import { SnapshotsService } from "@codebase/processes";

import { MeasureService } from "../measure/measure.service";

import { MissingChangesError, SNAPSHOT_PREFIX } from "./changes.constants";
import { BundleSizesService } from "./modules/bundle-sizes/bundle-sizes.service";
import { ClassificationService } from "./modules/classification/classification.service";
import { ItemsService } from "./modules/items/items.service";
import { ProjectMetricsService } from "./modules/project-metrics/project-metrics.service";
import { ROOT_PROJECT_NAME } from "./modules/projects/projects.constants";
import { ProjectsService } from "./modules/projects/projects.service";

import type { MeasurementResult } from "../measure/measure.types";
import type {
  AssembleReportArguments,
  BranchReport,
  ReportChangesArguments,
} from "./changes.types";
import type { ProjectOutcome } from "./modules/project-metrics/project-metrics.types";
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
    private readonly bundleSizes: BundleSizesService,
    private readonly classification: ClassificationService,
    private readonly configurations: ConfigurationService,
    private readonly items: ItemsService,
    private readonly measurement: MeasureService,
    private readonly metrics: ProjectMetricsService,
    private readonly projects: ProjectsService,
    private readonly snapshots: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Makes the report out of what was found and measured, reading the last of the two sides. */
  private assemble({
    args,
    branch,
    classified,
    outcomes,
    settings,
  }: AssembleReportArguments): CodometerChangeReport {
    const { marker } = settings.projects;
    const measured = this.metrics.collectMetrics(branch, outcomes);
    const weighed = this.bundleSizes.weigh({
      baselineDirectory:
        args.baselineDirectory &&
        path.resolve(args.workingDirectory, args.baselineDirectory),
      projects: this.projects.list(branch.after, marker),
      root: branch.root,
    });

    return {
      failures: this.unique([
        ...this.attribute(branch, marker, classified.failures),
        ...measured.failures,
        ...weighed.failures,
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
    marker: string,
    failures: ReportFailure[],
  ): ChangeFailure[] {
    const after = this.projects.list(branch.after, marker);
    const before = this.projects.list(branch.before, marker);

    return failures.map(({ reason, subject }) => {
      const holder = branch.after.paths.includes(subject)
        ? this.projects.locate(after, subject)
        : this.projects.locate(before, subject);

      return { project: holder?.name ?? ROOT_PROJECT_NAME, reason, subject };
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
    const { branch, configurationPath, settings } = await this.openBranch(args);

    // Everything is read inside, since both sides are gone once removed.
    try {
      const search = {
        changedPaths: this.changedPathsOf(branch),
        settings,
      };
      const classified = this.classification.classify({
        after: this.items.find({ ...search, snapshot: branch.after }),
        before: this.items.find({ ...search, snapshot: branch.before }),
        branch,
        settings,
      });
      const outcomes: ProjectOutcome[] = [];

      for (const { sides, skipped, target } of await this.metrics.prepare({
        branch,
        configurationPath,
        settings,
      })) {
        // Set once the after side is measured, so it outlives a later failure.
        let after: MeasurementResult | undefined;

        try {
          if (sides instanceof Error) {
            throw sides;
          }

          after = this.measurement.measure(sides.after);
          const before = sides.before && this.measurement.measure(sides.before);

          outcomes.push({ measured: { after, before }, skipped, target });
        } catch (error: unknown) {
          outcomes.push({ measured: { after, error }, skipped, target });
        }
      }

      return {
        report: this.assemble({
          args,
          branch,
          classified,
          outcomes,
          settings,
        }),
        types: settings.types,
      };
    } finally {
      this.snapshots.remove(branch);
    }
  }
}
