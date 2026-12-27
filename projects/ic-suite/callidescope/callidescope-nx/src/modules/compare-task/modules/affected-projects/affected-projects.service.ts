import { existsSync } from "node:fs";
import path from "node:path";

import { TracedProjectsService } from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { DeletionsService, NxService } from "@codebase/processes";

import { WORKSPACE_PROJECT_ROOT } from "../../../options/options.constants";

import type {
  AffectedProjects,
  ListAffectedProjectsArguments,
} from "./affected-projects.types";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

/**
 * Lists the projects a branch affects, for one comparison to cover them all. Nx names those the branch kept or added, git those it deleted.
 */
@Injectable()
export class AffectedProjectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly nxService: NxService,
    private readonly deletionsService: DeletionsService,
    private readonly tracedProjectsService: TracedProjectsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether a side of the branch traces the workspace root: it has a configuration of its
   * own, or no other project beside it.
   */
  private comparesRoot(args: {
    configuration: ResolvedCallidescopeConfiguration;
    configurationPath: string;
    deleted: readonly string[];
    programPath: string;
    workspaceRoot: string;
  }): boolean {
    const { configuration, configurationPath, deleted, workspaceRoot } = args;
    const { projectConfigurationPath } = configuration;
    const { fileFilter, startingProjects } = this.tracedProjectsService.select({
      configuration,
      configurationPath,
      directories: [],
      workspaceRoot,
    });

    return (
      !fileFilter.isExcluded(args.programPath) &&
      (startingProjects.every((project) => project.root === "") ||
        (projectConfigurationPath !== undefined &&
          deleted.includes(projectConfigurationPath)) ||
        this.configurationService.hasProjectConfiguration({
          project: "",
          projectConfigurationPath,
          workspaceConfigurationPath: configurationPath,
          workspaceRoot,
        }))
    );
  }

  /** The directories holding a program on a side of the branch, the affected and the deleted. */
  private findProjects(args: {
    affected: readonly string[];
    deleted: readonly string[];
    programPath: string;
    workspaceRoot: string;
  }): Set<string> {
    const suffix = `/${args.programPath}`;

    return new Set([
      ...args.affected.filter((directory) =>
        existsSync(path.join(args.workspaceRoot, directory, args.programPath)),
      ),
      ...args.deleted
        // The root's own has no folder before it.
        .map((file) => `/${file}`)
        .filter((file) => file.endsWith(suffix))
        .map((file) => file.slice(1, -suffix.length) || WORKSPACE_PROJECT_ROOT),
    ]);
  }

  // 🌎 Public Methods

  /** The affected and deleted directories holding a program, since the branch left the base. */
  public async list(
    args: ListAffectedProjectsArguments,
  ): Promise<AffectedProjects> {
    const { workspaceRoot } = args;
    const { base, deleted } = this.deletionsService.list({
      base: args.base,
      head: args.head,
      workingDirectory: workspaceRoot,
    });
    const affected = this.nxService.listAffected({
      base,
      head: args.head,
      target: args.target,
    });
    const configurationPath = path.resolve(
      workspaceRoot,
      args.configurationPath,
    );
    const { configuration } =
      await this.configurationService.loadConfigurationFile({
        configurationPath,
      });
    const programPath = this.configurationService.requireProjectTsconfigPath(
      configuration.projectTsconfigPath,
      "the workspace configuration",
    );
    const directories = this.findProjects({
      affected: affected.map((project) => project.directory),
      deleted,
      programPath,
      workspaceRoot,
    });

    if (
      directories.has(WORKSPACE_PROJECT_ROOT) &&
      !this.comparesRoot({
        configuration,
        configurationPath,
        deleted,
        programPath,
        workspaceRoot,
      })
    ) {
      directories.delete(WORKSPACE_PROJECT_ROOT);
    }

    return { base, directories: [...directories].toSorted() };
  }
}
