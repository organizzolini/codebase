import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { FileFilterService } from "../../file-filter.service";
import { WorkspaceService } from "../../workspace.service";

import type { WorkspaceProject } from "../../workspace.types";
import type {
  TracedProjects,
  TracedProjectsArguments,
} from "./traced-projects.types";

/**
 * Decides which projects a run traces, from its configuration.
 *
 * One answer for a trace, a listing of limits, a comparison, and a host that
 * infers targets, so none of them covers a project another leaves out.
 */
@Injectable()
export class TracedProjectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly fileFilterService: FileFilterService,
    private readonly workspaceService: WorkspaceService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Leaves out a root that only holds other projects. Having its own configuration is what
   * makes it one of them.
   */
  private excludeContainingRoot(
    projects: WorkspaceProject[],
    args: TracedProjectsArguments,
  ): WorkspaceProject[] {
    const isContainer =
      projects.some((project) => project.root !== "" && !project.isExcluded) &&
      !this.configurationService.hasProjectConfiguration({
        project: "",
        projectConfigurationPath: args.configuration.projectConfigurationPath,
        projectConfigurationRoot: args.projectConfigurationRoot,
        workspaceConfigurationPath: args.configurationPath,
        workspaceRoot: args.workspaceRoot,
      });

    return isContainer
      ? projects.map((project) =>
          project.root === "" ? { ...project, isExcluded: true } : project,
        )
      : projects;
  }

  // 🌎 Public Methods

  /** Finds the projects a run starts from, and every one of the workspace. */
  public select(
    args: TracedProjectsArguments & { readonly directories: readonly string[] },
  ): TracedProjects {
    const { configuration, workspaceRoot } = args;
    const fileFilter = this.fileFilterService.buildFileFilter({
      exclude: configuration.exclude,
      excludeFrom: configuration.excludeFrom,
      workspaceRoot,
    });
    const shared = {
      fileFilter,
      includeHiddenFolders: configuration.includeHiddenFolders,
      projectTsconfigPath: this.configurationService.requireProjectTsconfigPath(
        configuration.projectTsconfigPath,
        `The projectTsconfigPath setting of ${args.configurationPath}`,
      ),
      workspaceRoot,
    };
    const workspaceProjects = this.excludeContainingRoot(
      this.workspaceService.discoverProjects({ ...shared, directories: [] }),
      args,
    );
    // A run naming no directory asked for every project, which is found already.
    const named =
      args.directories.length === 0
        ? workspaceProjects
        : this.workspaceService.discoverProjects({
            ...shared,
            directories: args.directories,
          });

    return {
      fileFilter,
      startingProjects: named.filter((project) => !project.isExcluded),
      workspaceProjects,
    };
  }

  /** Whether a run of the whole workspace traces the project at its root. */
  public tracesRoot(args: TracedProjectsArguments): boolean {
    return this.select({ ...args, directories: [] }).startingProjects.some(
      (project) => project.root === "",
    );
  }
}
