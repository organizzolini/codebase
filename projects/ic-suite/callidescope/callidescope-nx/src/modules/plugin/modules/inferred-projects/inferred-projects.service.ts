import { existsSync } from "node:fs";
import path from "node:path";

import { FileFilterService, TracedProjectsService } from "@callidescope/core";
import { Injectable } from "@nestjs/common";

import { WorkspaceProjectService } from "@codebase/processes";

import { WORKSPACE_PROJECT_ROOT } from "../../../options/options.constants";
import {
  ProjectConfigurationPathMismatchError,
  ProjectTsconfigPathMismatchError,
} from "../../plugin.constants";

import type { CallidescopePluginOptions } from "../../../options/options.types";
import type { InferredProject } from "../../plugin.types";
import type { ReadInferredProjectsArguments } from "./inferred-projects.types";
import type { FileFilter } from "@callidescope/core";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

/**
 * Decides which projects get targets, and what each may be asked of.
 */
@Injectable()
export class InferredProjectsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly fileFilterService: FileFilterService,
    private readonly tracedProjectsService: TracedProjectsService,
    private readonly workspaceProjectService: WorkspaceProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds the predicate for projects the workspace configuration excludes from every trace.
   * A configuration that cannot load excludes nothing.
   */
  private buildExclusionFilter(args: {
    configuration: ResolvedCallidescopeConfiguration | undefined;
    pluginOptions: CallidescopePluginOptions;
    workspaceRoot: string;
  }): FileFilter {
    const { configuration, pluginOptions } = args;

    if (configuration === undefined) {
      return { isExcluded: (): boolean => false };
    }

    // The registration's path keys the cache and the configuration's path
    // drives the trace, so two values for one fact would judge a project by
    // one file and cache it by another.
    if (
      configuration.projectConfigurationPath !==
      pluginOptions.projectConfigurationPath
    ) {
      throw new ProjectConfigurationPathMismatchError({
        configurationPath: pluginOptions.configurationPath,
        declared: configuration.projectConfigurationPath,
        registered: pluginOptions.projectConfigurationPath,
      });
    }

    // The same fact in two places, for the same reason: this registration
    // decides which projects hold a program, the configuration decides which
    // are traced.
    if (
      configuration.projectTsconfigPath !== pluginOptions.projectTsconfigPath
    ) {
      throw new ProjectTsconfigPathMismatchError({
        configurationPath: pluginOptions.configurationPath,
        declared: configuration.projectTsconfigPath,
        registered: pluginOptions.projectTsconfigPath,
      });
    }

    return this.fileFilterService.buildFileFilter({
      exclude: configuration.exclude,
      excludeFrom: configuration.excludeFrom,
      workspaceRoot: args.workspaceRoot,
    });
  }

  /**
   * Whether the workspace configuration has a run trace a project holding a program. The root
   * is traced for its own files alone, or not at all.
   */
  private coversProject(
    args: ReadInferredProjectsArguments & {
      readonly fileFilter: FileFilter;
      readonly root: string;
    },
  ): boolean {
    const { configuration, pluginOptions, root, workspaceRoot } = args;

    // One that cannot load covers every project, whose check then says why.
    if (configuration === undefined) {
      return true;
    }

    return root === WORKSPACE_PROJECT_ROOT
      ? this.tracedProjectsService.tracesRoot({
          configuration,
          configurationPath: pluginOptions.configurationPath,
          workspaceRoot,
        })
      : this.tracedProjectsService.searchesFolder({
          configuration,
          folder: root,
        }) &&
          !args.fileFilter.isExcluded(
            // As the configuration's globs name it, in POSIX form.
            path.posix.join(root, pluginOptions.projectTsconfigPath),
          );
  }

  /** Whether a project's directory holds a TypeScript program to trace. */
  private holdsProgram(args: {
    projectRoot: string;
    projectTsconfigPath: string;
    workspaceRoot: string;
  }): boolean {
    return existsSync(
      path.join(args.workspaceRoot, args.projectRoot, args.projectTsconfigPath),
    );
  }

  // 🌎 Public Methods

  /** Each project this plugin has a target for, and what it may be asked of. */
  public read(args: ReadInferredProjectsArguments): InferredProject[] {
    const fileFilter = this.buildExclusionFilter(args);
    const { projectTsconfigPath } = args.pluginOptions;
    const roots = this.workspaceProjectService.findProjects({
      files: args.projectConfigurationFiles,
      workspaceRoot: args.workspaceRoot,
    });
    const workspaceProject = this.workspaceProjectService.find({
      configurationPath: args.pluginOptions.configurationPath,
      workspaceRoot: args.workspaceRoot,
    });

    const projects = roots.map((root) => {
      const hasProgram = this.holdsProgram({
        projectRoot: root,
        projectTsconfigPath,
        workspaceRoot: args.workspaceRoot,
      });
      const isCovered =
        hasProgram && this.coversProject({ ...args, fileFilter, root });

      return {
        // An untraced root's program is the other projects' files.
        holdsProgram: root === WORKSPACE_PROJECT_ROOT ? isCovered : hasProgram,
        isCovered,
        isWorkspace: root === workspaceProject,
        root,
      };
    });
    // Whether some check would fail where a run of the command does.
    const isChecked =
      args.configuration !== undefined &&
      projects.some((project) => project.isCovered);

    return projects
      .filter((project) => project.holdsProgram || project.isWorkspace)
      .map((project) => ({
        ...project,
        checksWorkspace:
          project.isWorkspace && !project.isCovered && !isChecked,
      }));
  }
}
