import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import { MissingChangesError } from "./changes.constants";
import { ClassificationService } from "./modules/classification/classification.service";
import { ItemsService } from "./modules/items/items.service";
import { ROOT_PROJECT_NAME } from "./modules/items/modules/projects/projects.constants";
import { ProjectsService } from "./modules/items/modules/projects/projects.service";
import { ProjectMetricsService } from "./modules/project-metrics/project-metrics.service";
import { SnapshotsService } from "./modules/snapshots/snapshots.service";

import type { ReportChangesArguments } from "./changes.types";
import type { ChangeSet } from "./modules/snapshots/snapshots.types";
import type {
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
    private readonly classification: ClassificationService,
    private readonly configurations: ConfigurationService,
    private readonly items: ItemsService,
    private readonly metrics: ProjectMetricsService,
    private readonly projects: ProjectsService,
    private readonly snapshots: SnapshotsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Puts each file that could not be read under the project holding it, after the branch or before. */
  private attribute(
    changes: ChangeSet,
    marker: string,
    failures: ReportFailure[],
  ): CodometerChangeReport["failures"] {
    const after = this.projects.list(changes.after, marker);
    const before = this.projects.list(changes.before, marker);

    return failures.map(({ reason, subject }) => {
      const holder = changes.after.paths.includes(subject)
        ? this.projects.locate(after, subject)
        : this.projects.locate(before, subject);

      return { project: holder?.name ?? ROOT_PROJECT_NAME, reason, subject };
    });
  }

  /** Both sides' changed paths, which both item searches must be given. */
  private changedPathsOf({ files }: ChangeSet): string[] {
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

  /** Says each failure once, since both sides of a project can fail the same way. */
  private unique(
    failures: CodometerChangeReport["failures"],
  ): CodometerChangeReport["failures"] {
    return [
      ...new Map(
        failures.map((failure) => [JSON.stringify(failure), failure]),
      ).values(),
    ];
  }

  // 🌎 Public Methods

  /** Lists what the branch changed since it left `base`, and measures every touched project on both sides. */
  async report(args: ReportChangesArguments): Promise<CodometerChangeReport> {
    const configurationPath = path.resolve(
      args.workingDirectory,
      args.configurationPath,
    );
    const configuration = await this.configurations.loadConfiguration({
      configurationPath,
    });
    const settings = configuration.changes;

    if (settings === undefined) {
      throw new MissingChangesError(args.configurationPath);
    }

    // Everything is read inside, since both sides are gone once it settles.
    return this.snapshots.compare(
      {
        base: args.base,
        head: args.head,
        workingDirectory: args.workingDirectory,
      },
      async (changes) => {
        const { marker } = settings.projects;
        const changedPaths = this.changedPathsOf(changes);
        // Called directly, since a helper would add a frame to a deep stack.
        const search = { changedPaths, configuration: settings };
        const classified = this.classification.classify({
          after: this.items.find({ ...search, snapshot: changes.after }),
          before: this.items.find({ ...search, snapshot: changes.before }),
          changes,
          configuration: settings,
        });
        const measured = await this.metrics.measure({
          changes,
          configurationPath,
          settings,
        });
        const weighed = this.metrics.weigh({
          baselineDirectory:
            args.baselineDirectory &&
            path.resolve(args.workingDirectory, args.baselineDirectory),
          projects: this.projects.list(changes.after, marker),
          root: changes.root,
        });

        return {
          failures: this.unique([
            ...this.attribute(changes, marker, classified.failures),
            ...measured.failures,
            ...weighed.failures,
          ]),
          items: classified.items,
          metrics: measured.metrics,
          sizes: weighed.sizes,
          uncovered: classified.uncovered,
        };
      },
    );
  }
}
