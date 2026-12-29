import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";

import {
  ConfigurationInputsService,
  WorkspaceProjectService,
} from "@codebase/processes";

import { TargetsService } from "./modules/targets/targets.service";
import { ToolInputsService } from "./modules/tool-inputs/tool-inputs.service";
import { TsconfigInputsService } from "./modules/tsconfig-inputs/tsconfig-inputs.service";
import {
  DEFAULT_COMPARE_TARGET_NAME,
  DEFAULT_MEASURE_TARGET_NAME,
  EXECUTOR_OPTION_SURFACE,
  OptionRenamedError,
  PLUGIN_OPTION_SURFACE,
  PROJECT_PATH_OPTION_SURFACE,
  PROJECT_TSCONFIG_OPTION_SURFACE,
  WORKSPACE_PROJECT_ROOT,
} from "./plugin.constants";

import type {
  CodependixPluginOptions,
  InferenceLogger,
  InferredInput,
  InferredTargets,
  InferTargetsArguments,
  ResolvePluginOptionsArguments,
} from "./plugin.types";
import type { ConfigurationInputs } from "@codebase/processes";

/**
 * Reads this plugin's registration and infers its targets from it. Every option is checked
 * before use, and an unusable target name falls back to its default.
 */
@Injectable()
export class PluginService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationInputsService: ConfigurationInputsService,
    private readonly configurationService: ConfigurationService,
    private readonly targetsService: TargetsService,
    private readonly toolInputsService: ToolInputsService,
    private readonly tsconfigInputsService: TsconfigInputsService,
    private readonly workspaceProjectService: WorkspaceProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What each project's targets read their rules from, warning when git cannot say what it ignores. */
  private listConfigurationInputs(args: {
    logger: InferenceLogger;
    pluginOptions: CodependixPluginOptions;
    projectRoots: readonly string[];
    workspaceRoot: string;
  }): ReadonlyMap<string, ConfigurationInputs> {
    const { pluginOptions, projectRoots, workspaceRoot } = args;
    const { problem, projects } = this.configurationInputsService.list({
      configurations: new Map(
        projectRoots.map((projectRoot) => [
          projectRoot,
          [
            path.join(workspaceRoot, pluginOptions.configurationPath),
            path.join(
              workspaceRoot,
              projectRoot,
              pluginOptions.projectConfigurationPath,
            ),
          ],
        ]),
      ),
      workspaceRoot,
    });

    if (problem !== undefined) {
      args.logger.warn(
        `🕸️ Cached no codependix measure, as git could not say which configurations it ignores: ${problem}`,
      );
    }

    return projects;
  }

  /** Reads a non-empty string field from an untrusted record. */
  private readString(args: {
    key: string;
    record: Record<string, unknown>;
  }): string | undefined {
    const value = args.record[args.key];

    return typeof value === "string" && value !== "" ? value : undefined;
  }

  /** Uses caller-supplied cache inputs, or resolves them from the workspace. */
  private resolveCacheInputs(args: {
    logger: InferenceLogger;
    toolInputs?: readonly InferredInput[] | undefined;
    workspaceRoot: string;
  }): InferredInput[] {
    if (args.toolInputs !== undefined) {
      return [...args.toolInputs];
    }

    const resolutionArguments = {
      logger: args.logger,
      workspaceRoot: args.workspaceRoot,
    };

    return [
      ...this.toolInputsService.resolveToolInputs(resolutionArguments),
      ...this.tsconfigInputsService.resolveTsconfigInputs(resolutionArguments),
    ];
  }

  /** The projects given targets, and the one of them standing for the workspace. */
  private selectProjects(
    args: InferTargetsArguments,
    configurationPath: string,
  ): { projectRoots: string[]; workspaceProject: string | undefined } {
    const { projectConfigurationFiles: files, workspaceRoot } = args;
    const workspaceProject = this.workspaceProjectService.find({
      configurationPath,
      workspaceRoot,
    });

    return {
      projectRoots: this.workspaceProjectService
        .findProjects({ files, workspaceRoot })
        // The root's project is left out, unless it stands for the workspace.
        .filter(
          (root) =>
            root === workspaceProject || root !== WORKSPACE_PROJECT_ROOT,
        ),
      workspaceProject,
    };
  }

  /** The registration's options, refusing the renamed one. */
  private toCurrentRecord(options: unknown): Record<string, unknown> {
    const record = this.toRecord(options);

    if (record["gateTargetName"] !== undefined) {
      throw new OptionRenamedError();
    }

    return record;
  }

  /** Copies an untrusted value into a record, or an empty one. */
  private toRecord(value: unknown): Record<string, unknown> {
    return typeof value === "object" && value !== null ? { ...value } : {};
  }

  // 🌎 Public Methods

  /** Builds the targets of every project but the root's, and of the workspace's, keyed by root. */
  public async inferTargets(
    args: InferTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const pluginOptions = this.resolvePluginOptions({
      options: args.options,
    });
    const inferenceLogger = args.logger ?? logger;
    const cacheInputs = this.resolveCacheInputs({
      ...args,
      logger: inferenceLogger,
    });
    const { projectRoots, workspaceProject } = this.selectProjects(
      args,
      pluginOptions.configurationPath,
    );
    const configurationInputs = this.listConfigurationInputs({
      logger: inferenceLogger,
      pluginOptions,
      projectRoots,
      workspaceRoot: args.workspaceRoot,
    });

    return new Map(
      await Promise.all(
        [...configurationInputs].map(
          async ([projectRoot, configurations]) =>
            [
              projectRoot,
              await this.targetsService.buildTargets({
                cacheInputs,
                configurations,
                isWorkspace: projectRoot === workspaceProject,
                logger: inferenceLogger,
                pluginOptions,
                projectRoot,
                workspaceRoot: args.workspaceRoot,
              }),
            ] as const,
        ),
      ),
    );
  }

  /** The `configuration` option one run was given, refusing a run without it. */
  public resolveConfigurationPath(configuration: string | undefined): string {
    return this.configurationService.requireConfigurationPath(
      configuration,
      EXECUTOR_OPTION_SURFACE,
    );
  }

  /**
   * Resolves plugin options from an untrusted value. Every path option is
   * required and never searched for.
   */
  public resolvePluginOptions(
    args: ResolvePluginOptionsArguments,
  ): CodependixPluginOptions {
    const record = this.toCurrentRecord(args.options);

    const configurationPath =
      this.configurationService.requireConfigurationPath(
        this.readString({ key: "configurationPath", record }),
        PLUGIN_OPTION_SURFACE,
      );

    return {
      compareTargetName:
        this.readString({ key: "compareTargetName", record }) ??
        DEFAULT_COMPARE_TARGET_NAME,
      configurationPath: path.posix.normalize(configurationPath),
      measureTargetName:
        this.readString({ key: "measureTargetName", record }) ??
        DEFAULT_MEASURE_TARGET_NAME,
      projectConfigurationPath:
        this.configurationService.requireProjectConfigurationPath(
          this.readString({ key: "projectConfigurationPath", record }),
          PROJECT_PATH_OPTION_SURFACE,
        ),
      projectTsconfigPath: this.configurationService.requireProjectTsconfigPath(
        this.readString({ key: "projectTsconfigPath", record }),
        PROJECT_TSCONFIG_OPTION_SURFACE,
      ),
    };
  }
}
