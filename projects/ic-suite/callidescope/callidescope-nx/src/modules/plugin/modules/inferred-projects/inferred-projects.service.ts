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
   * Whether the workspace root is checked. It is where nothing at all is traced too, so that
   * its check fails.
   */
  private coversRoot(args: {
    configuration: ResolvedCallidescopeConfiguration | undefined;
    pluginOptions: CallidescopePluginOptions;
    workspaceRoot: string;
  }): boolean {
    const { configuration, workspaceRoot } = args;

    // One that cannot load covers every project, whose check then says why.
    if (configuration === undefined) {
      return true;
    }

    const { startingProjects } = this.tracedProjectsService.select({
      configuration,
      configurationPath: args.pluginOptions.configurationPath,
      directories: [],
      workspaceRoot,
    });

    return (
      startingProjects.length === 0 ||
      startingProjects.some((project) => project.root === "")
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

  /**
   * Whether the workspace configuration excludes this project, judged by its tsconfig
   * path in POSIX form.
   */
  private isExcludedProject(args: {
    fileFilter: FileFilter;
    projectRoot: string;
    projectTsconfigPath: string;
  }): boolean {
    return args.fileFilter.isExcluded(
      path.posix.join(args.projectRoot, args.projectTsconfigPath),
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

    return roots.flatMap((root) => {
      const isWorkspace = root === workspaceProject;
      const hasProgram = this.holdsProgram({
        projectRoot: root,
        projectTsconfigPath,
        workspaceRoot: args.workspaceRoot,
      });

      const isRoot = root === WORKSPACE_PROJECT_ROOT;
      const isCovered = isRoot
        ? (hasProgram || isWorkspace) && this.coversRoot(args)
        : hasProgram &&
          !this.isExcludedProject({
            fileFilter,
            projectRoot: root,
            projectTsconfigPath,
          });
      // An untraced root's program is the other projects' files.
      const holdsProgram = hasProgram && (!isRoot || isCovered);

      return holdsProgram || isWorkspace
        ? [{ holdsProgram, isCovered, isWorkspace, root }]
        : [];
    });
  }
}
