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
   * Whether a side of the branch may trace the workspace root, for the comparison to settle.
   * Nx names no root whose files became those of projects beneath it.
   */
  private comparesRoot(args: {
    affected: readonly string[];
    configuration: ResolvedCallidescopeConfiguration;
    configurationPath: string;
    deleted: readonly string[];
    programPath: string;
    workspaceRoot: string;
  }): boolean {
    const { configuration, configurationPath, workspaceRoot } = args;

    return (
      args.deleted.includes(args.programPath) ||
      (existsSync(path.join(workspaceRoot, args.programPath)) &&
        (args.affected.includes(WORKSPACE_PROJECT_ROOT) ||
          !this.tracedProjectsService.tracesRoot({
            configuration,
            configurationPath,
            workspaceRoot,
          })))
    );
  }

  /**
   * The directories holding a program on a side of the branch, the affected and the deleted,
   * but the root.
   */
  private findProjects(args: {
    affected: readonly string[];
    configuration: ResolvedCallidescopeConfiguration;
    deleted: readonly string[];
    programPath: string;
    workspaceRoot: string;
  }): string[] {
    const { configuration, programPath, workspaceRoot } = args;
    const suffix = `/${programPath}`;
    const deleted = args.deleted
      .filter((file) => file.endsWith(suffix))
      .map((file) => file.slice(0, -suffix.length))
      .filter((folder) =>
        this.tracedProjectsService.searchesFolder({ configuration, folder }),
      );
    const affected = args.affected.filter(
      (directory) =>
        directory !== WORKSPACE_PROJECT_ROOT &&
        existsSync(path.join(workspaceRoot, directory, programPath)),
    );

    return [...new Set([...affected, ...deleted])].toSorted();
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
    const branch = {
      affected: affected.map((project) => project.directory),
      configuration,
      deleted,
      programPath,
      workspaceRoot,
    };

    return {
      base,
      directories: this.findProjects(branch),
      optionalDirectories: this.comparesRoot({ ...branch, configurationPath })
        ? [WORKSPACE_PROJECT_ROOT]
        : [],
    };
  }
}
