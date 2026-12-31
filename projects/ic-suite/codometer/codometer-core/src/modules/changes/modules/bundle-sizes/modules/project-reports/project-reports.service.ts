import { existsSync, readdirSync, realpathSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codometer/input";
import { Injectable } from "@nestjs/common";

import {
  ConfigurationSourcesService,
  SnapshotsService,
} from "@codebase/processes";

import { ProjectsService } from "../../../projects/projects.service";
import { ReportLocationsService } from "../report-locations/report-locations.service";

import {
  explainUnknownNames,
  TOP_CONFIGURATION_STATES,
} from "./project-reports.constants";

import type { ProjectPair } from "../../../projects/projects.types";
import type {
  ProjectsSide,
  ReportLocation,
} from "../report-locations/report-locations.types";
import type {
  ListProjectReportsArguments,
  ProjectReports,
} from "./project-reports.types";

/* v8 ignore start -- the decorator helper emits a branch no test can reach */
/**
 * Finds each project's report now and before the branch, which may have moved it.
 */
@Injectable()
/* v8 ignore stop */
export class ProjectReportsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurations: ConfigurationService,
    private readonly locations: ReportLocationsService,
    private readonly projects: ProjectsService,
    private readonly snapshots: SnapshotsService,
    private readonly sources: ConfigurationSourcesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the branch changed what names a report: a configuration, or a file one imports. */
  private isRenamed(
    { branch, configurationPath: top }: ListProjectReportsArguments,
    { configurationPath }: ReportLocation,
  ): boolean {
    if (configurationPath === undefined) return true;

    const changed = new Set(
      branch.files.flatMap(({ after, before }) => [after, before]),
    );

    return [configurationPath, realpathSync(top)]
      .flatMap((file) => this.sources.list(file))
      .some((file) =>
        changed.has(path.relative(branch.root, file).split(path.sep).join("/")),
      );
  }

  /** The projects to look at by name, the root always, each with its folder before. */
  private listPairs({
    branch,
    only,
    rootName,
    settings,
  }: ListProjectReportsArguments): ProjectPair[] {
    const { marker } = settings.projects;
    const pairs = this.projects.pairAll({ branch, marker, rootName });

    return [
      { after: { name: rootName, root: "." }, before: "." },
      ...pairs.filter(({ after }) => after.root !== "."),
    ]
      .filter(({ after }) => only === undefined || after.root === only)
      .toSorted((left, right) =>
        left.after.name.localeCompare(right.after.name),
      );
  }

  /** The side before the branch, made ready to load its configurations, which its own top one names. */
  private async openBefore({
    branch,
    configurationPath,
    rootName,
    settings,
  }: ListProjectReportsArguments): Promise<ProjectsSide> {
    const { directory } = branch.before;
    const place = path
      .relative(branch.root, realpathSync(configurationPath))
      .split(path.sep)
      .join("/");
    const isOutside = place.startsWith("../") || path.isAbsolute(place);
    // Git may know it by another name there.
    const subject =
      branch.files.find(({ after }) => after === place)?.before ?? place;
    const side = {
      configurationPath: isOutside
        ? configurationPath
        : path.join(directory, subject),
      directory,
    };

    try {
      this.snapshots.prepare({ branch, workingDirectory: branch.root });
    } catch {
      // With nothing installed, a configuration that imports no package still loads, and any other is said to fail.
    }

    const named = await this.readConfigurationName(side.configurationPath);

    if ("configuration" in named) {
      return { ...side, ...named, problem: undefined };
    }

    const { configuration, marker } = settings.projects;
    const projects = this.projects.list(branch.after, { marker, rootName });

    return {
      ...side,
      configuration,
      problem: {
        project: this.projects.locate(projects, place)?.name ?? rootName,
        reason: explainUnknownNames(named.state, configuration),
        subject,
      },
    };
  }

  /** What names the projects' configurations by a top one, or what is wrong with that. */
  private async readConfigurationName(
    configurationPath: string,
  ): Promise<{ configuration: string } | { state: string }> {
    if (!existsSync(configurationPath)) {
      return { state: TOP_CONFIGURATION_STATES.absent };
    }

    try {
      const { changes } = await this.configurations.loadConfiguration({
        configurationPath,
      });

      return changes === undefined
        ? { state: TOP_CONFIGURATION_STATES.withoutChanges }
        : { configuration: changes.projects.configuration };
    } catch {
      return { state: TOP_CONFIGURATION_STATES.unreadable };
    }
  }

  // 🌎 Public Methods

  /** Every project's report now, and where it was if the branch moved the report of one it built or touched. */
  async list(args: ListProjectReportsArguments): Promise<ProjectReports[]> {
    const { baselineDirectory, branch, configurationPath, settings, touched } =
      args;
    const hasBaseline =
      baselineDirectory !== undefined &&
      existsSync(baselineDirectory) &&
      readdirSync(baselineDirectory).length > 0;
    const side = {
      configuration: settings.projects.configuration,
      configurationPath,
      directory: branch.root,
      problem: undefined,
    };
    const found = await Promise.all(
      this.listPairs(args).map(async ({ after: { name, root }, before }) => {
        const after = await this.locations.locate({ root, side });
        const isTouched = touched.has(root);
        const isShown =
          isTouched ||
          (after.file !== undefined &&
            existsSync(path.resolve(branch.root, after.file)));
        const isMoved =
          hasBaseline &&
          isShown &&
          before !== undefined &&
          (before !== root || this.isRenamed(args, after));

        return { after, before: isMoved ? before : undefined, isTouched, name };
      }),
    );
    const sideBefore = found.some(({ before }) => before !== undefined)
      ? await this.openBefore(args)
      : undefined;

    return Promise.all(
      found.map(async ({ after, before, isTouched, name }) => ({
        after,
        before:
          sideBefore === undefined || before === undefined
            ? after
            : await this.locations.locate({ root: before, side: sideBefore }),
        isTouched,
        project: name,
      })),
    );
  }
}
