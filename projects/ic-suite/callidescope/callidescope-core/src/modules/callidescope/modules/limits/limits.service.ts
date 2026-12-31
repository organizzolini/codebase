import path from "node:path";

import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { TracedProjectsService } from "../../../workspace/modules/traced-projects/traced-projects.service";
import { readRejection } from "../../callidescope.constants";

import { LIMIT_NAMES } from "./limits.constants";

import type {
  LimitName,
  ListLimitsArguments,
  ListResult,
  ProjectLimitRow,
} from "./limits.types";
import type { ProjectLimits } from "@callidescope/input";

/**
 * Says what every project in a workspace is gated by, without tracing it.
 *
 * Reads configuration only. The numbers come from `ConfigurationService.resolveLimits`,
 * the same resolver a gated run reads, so a listing cannot disagree with the gate.
 */
@Injectable()
export class LimitsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly tracedProjectsService: TracedProjectsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds the call-stack and React limit rows for one project. */
  private toProjectRows(args: {
    limits: ProjectLimits;
    project: string;
    workspaceRoot: string;
  }): ProjectLimitRow[] {
    return LIMIT_NAMES.map((limit) => this.toRow({ ...args, limit }));
  }

  /**
   * Reads one resolved limit into its row, naming the file only when a file wrote the number.
   */
  private toRow(args: {
    limit: LimitName;
    limits: ProjectLimits;
    project: string | undefined;
    workspaceRoot: string;
  }): ProjectLimitRow {
    const value = args.limits[args.limit];

    return {
      limit: args.limit,
      path:
        args.limits.path === undefined || value === undefined
          ? undefined
          : path.relative(args.workspaceRoot, args.limits.path),
      project: args.project,
      value,
    };
  }

  /** Builds the workspace's call-stack and React limit rows. */
  private toWorkspaceRows(args: {
    limits: ProjectLimits;
    workspaceRoot: string;
  }): ProjectLimitRow[] {
    return LIMIT_NAMES.map((limit) =>
      this.toRow({ ...args, limit, project: undefined }),
    );
  }

  // 🌎 Public Methods

  /**
   * Resolves every project's limits, workspace default first. Writes and gates nothing.
   * A missing or unknown-type workspace file is a rejection; a refused project config throws.
   */
  public async list(args: ListLimitsArguments): Promise<ListResult> {
    const { workspaceRoot } = args;
    // The file-aware load, with `authored` alongside the resolved object: the listing names
    // the file each number was written in, so it must know which file is the workspace's own
    // and which numbers that file wrote.
    let loaded: Awaited<
      ReturnType<ConfigurationService["loadConfigurationFile"]>
    >;

    try {
      loaded = await this.configurationService.loadConfigurationFile({
        configurationPath: args.config,
      });
    } catch (error) {
      const rejection = readRejection(error);

      if (rejection === undefined) {
        throw error;
      }

      return { failed: true, rejection };
    }

    const { authored, configuration, path: configurationPath } = loaded;
    // The run's own exclusions alone: a project excluding all its files still has limits.
    const projects = this.tracedProjectsService
      .select({
        configuration,
        configurationPath,
        directories: configuration.directories,
        workspaceRoot,
      })
      .startingProjects.map((project) => project.name);
    const projectConfigurations =
      await this.configurationService.loadProjectConfigurations({
        projectConfigurationPath: configuration.projectConfigurationPath,
        projects,
        workspaceConfigurationPath: configurationPath,
        workspaceRoot,
      });
    const limits = this.configurationService.resolveLimits({
      projectConfigurations,
      projects,
      workspaceAuthoredLimits: authored.limits,
      workspaceConfiguration: configuration,
      workspaceConfigurationPath: configurationPath,
    });

    return {
      failed: false,
      listing: {
        declaringProjectCount: projectConfigurations.length,
        projectCount: projects.length,
        rows: [
          ...this.toWorkspaceRows({ limits: limits.workspace, workspaceRoot }),
          ...[...limits.byProject].flatMap(([project, projectLimits]) =>
            this.toProjectRows({
              limits: projectLimits,
              project,
              workspaceRoot,
            }),
          ),
        ],
      },
    };
  }
}
