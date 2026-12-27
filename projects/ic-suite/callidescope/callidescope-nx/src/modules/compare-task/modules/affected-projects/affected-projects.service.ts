import { existsSync } from "node:fs";
import path from "node:path";

import { FileFilterService, TracedProjectsService } from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { FileChangesService, NxService } from "@codebase/processes";

import { WORKSPACE_PROJECT_ROOT } from "../../../options/options.constants";

import type {
  AffectedProjects,
  Branch,
  ListAffectedProjectsArguments,
} from "./affected-projects.types";

/**
 * Lists the projects a branch affects, for one comparison to cover them all. Nx names those the branch kept or added, git those it deleted.
 */
@Injectable()
export class AffectedProjectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly nxService: NxService,
    private readonly fileChangesService: FileChangesService,
    private readonly fileFilterService: FileFilterService,
    private readonly tracedProjectsService: TracedProjectsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether the branch may have changed that a run traces the root: by what the configuration
   * excludes, by the root's own configuration, or by a project beneath it that came or went.
   */
  private changesRoot(branch: Branch): boolean {
    const { changes, configuration, programPath, workspaceRoot } = branch;
    const { exclude, excludeFrom, projectConfigurationPath } = configuration;
    const moved = [...changes.added, ...changes.deleted];
    const changed = new Set([...moved, ...changes.modified]);
    const deciding = [branch.configurationPath, ...excludeFrom].map((file) =>
      path
        .relative(workspaceRoot, path.resolve(workspaceRoot, file))
        .replaceAll("\\", "/"),
    );

    if (deciding.some((file) => changed.has(file))) return true;

    return (
      ((projectConfigurationPath !== undefined &&
        moved.includes(projectConfigurationPath)) ||
        this.findPrograms(moved, branch).length > 0) &&
      !this.fileFilterService
        .buildFileFilter({ exclude, excludeFrom, workspaceRoot })
        .isExcluded(programPath)
    );
  }

  /**
   * Whether a side of the branch may trace the workspace root, for the comparison to settle.
   * Nx names no root whose files became those of projects beneath it.
   */
  private comparesRoot(branch: Branch): boolean {
    const { configuration, configurationPath, programPath, workspaceRoot } =
      branch;

    // A root that held no program is traced on neither side.
    if (
      !existsSync(path.join(workspaceRoot, programPath)) &&
      !branch.changes.deleted.includes(programPath)
    ) {
      return false;
    }

    return this.tracedProjectsService.tracesRoot({
      configuration,
      configurationPath,
      workspaceRoot,
    })
      ? branch.affected.includes(WORKSPACE_PROJECT_ROOT)
      : this.changesRoot(branch);
  }

  /** The folders of the files that are a program a search for projects finds, `.` the root. */
  private findPrograms(files: readonly string[], branch: Branch): string[] {
    const { configuration, programPath } = branch;

    return files
      .filter((file) => `/${file}`.endsWith(`/${programPath}`))
      .map(
        (file) =>
          file.slice(0, -programPath.length - 1) || WORKSPACE_PROJECT_ROOT,
      )
      .filter((folder) =>
        this.tracedProjectsService.searchesFolder({ configuration, folder }),
      );
  }

  /**
   * The directories holding a program on a side of the branch, the affected and the deleted,
   * but the root.
   */
  private findProjects(branch: Branch): string[] {
    const affected = branch.affected.filter((directory) =>
      existsSync(
        path.join(branch.workspaceRoot, directory, branch.programPath),
      ),
    );
    const deleted = this.findPrograms(branch.changes.deleted, branch);

    return [...new Set([...affected, ...deleted])]
      .filter((directory) => directory !== WORKSPACE_PROJECT_ROOT)
      .toSorted();
  }

  // 🌎 Public Methods

  /** The affected and deleted directories holding a program, since the branch left the base. */
  public async list(
    args: ListAffectedProjectsArguments,
  ): Promise<AffectedProjects> {
    const { workspaceRoot } = args;
    const changes = this.fileChangesService.list({
      base: args.base,
      head: args.head,
      workingDirectory: workspaceRoot,
    });
    const affected = this.nxService.listAffected({
      base: changes.base,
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
      changes,
      configuration,
      configurationPath,
      programPath,
      workspaceRoot,
    };

    return {
      base: changes.base,
      directories: this.findProjects(branch),
      optionalDirectories: this.comparesRoot(branch)
        ? [WORKSPACE_PROJECT_ROOT]
        : [],
    };
  }
}
