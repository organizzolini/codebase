import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";

import { WorkspaceProjectService } from "@codebase/processes";

import { TargetsService } from "./modules/targets/targets.service";
import { ToolInputsService } from "./modules/tool-inputs/tool-inputs.service";
import { TsconfigInputsService } from "./modules/tsconfig-inputs/tsconfig-inputs.service";
import {
  CODEPENDIX_NX_PLUGIN_NAME,
  DEFAULT_COMPARE_TARGET_NAME,
  DEFAULT_MEASURE_TARGET_NAME,
  EXECUTOR_OPTION_SURFACE,
  NX_CONFIGURATION_FILENAME,
  OptionRenamedError,
  PLUGIN_OPTION_SURFACE,
  PROJECT_CONFIGURATION_FILENAME,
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

/**
 * Reads this plugin's registration and infers its targets from it. Every option is checked
 * before use, and an unusable target name falls back to its default.
 */
@Injectable()
export class PluginService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly targetsService: TargetsService,
    private readonly toolInputsService: ToolInputsService,
    private readonly tsconfigInputsService: TsconfigInputsService,
    private readonly workspaceProjectService: WorkspaceProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Narrows an untrusted value to an array without widening it to `any`. */
  private isUnknownArray(value: unknown): value is unknown[] {
    return Array.isArray(value);
  }

  /**
   * Reads the workspace's `nx.json`, or nothing when it cannot be read. The caller falls back
   * to the conventional paths.
   */
  private readNxConfiguration(workspaceRoot: string): unknown {
    try {
      return JSON.parse(
        readFileSync(
          path.join(workspaceRoot, NX_CONFIGURATION_FILENAME),
          "utf8",
        ),
      ) as unknown;
    } catch {
      return undefined;
    }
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
    logger?: InferenceLogger | undefined;
    toolInputs?: readonly InferredInput[] | undefined;
    workspaceRoot: string;
  }): InferredInput[] {
    if (args.toolInputs !== undefined) {
      return [...args.toolInputs];
    }

    const resolutionArguments = {
      logger: args.logger ?? logger,
      workspaceRoot: args.workspaceRoot,
    };

    return [
      ...this.toolInputsService.resolveToolInputs(resolutionArguments),
      ...this.tsconfigInputsService.resolveTsconfigInputs(resolutionArguments),
    ];
  }

  /**
   * The project roots among the files Nx matched, the workspace root only
   * where it stands for the workspace.
   */
  private selectProjectRoots(
    projectConfigurationFiles: readonly string[],
    workspaceProject: string,
  ): string[] {
    return projectConfigurationFiles
      .filter(
        (projectConfigurationFile) =>
          path.basename(projectConfigurationFile) ===
          PROJECT_CONFIGURATION_FILENAME,
      )
      .map((projectConfigurationFile) => path.dirname(projectConfigurationFile))
      .filter(
        (projectRoot) =>
          projectRoot !== WORKSPACE_PROJECT_ROOT ||
          projectRoot === workspaceProject,
      );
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

  /** Builds the targets of every project Nx matched, keyed by project root. */
  public async inferTargets(
    args: InferTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const pluginOptions = this.resolvePluginOptions({
      options: args.options,
    });
    const cacheInputs = this.resolveCacheInputs(args);
    const workspaceProject = this.workspaceProjectService.find({
      configurationPath: pluginOptions.configurationPath,
      isProject: (folder) =>
        existsSync(
          path.join(args.workspaceRoot, folder, PROJECT_CONFIGURATION_FILENAME),
        ),
      workspaceRoot: args.workspaceRoot,
    });
    const projectRoots = this.selectProjectRoots(
      args.projectConfigurationFiles,
      workspaceProject,
    );

    return new Map(
      await Promise.all(
        projectRoots.map(
          async (projectRoot) =>
            [
              projectRoot,
              await this.targetsService.buildTargets({
                cacheInputs,
                isWorkspace: projectRoot === workspaceProject,
                logger: args.logger ?? logger,
                pluginOptions,
                projectRoot,
                workspaceRoot: args.workspaceRoot,
              }),
            ] as const,
        ),
      ),
    );
  }

  /**
   * Returns this plugin's options from its `nx.json` entry. Nx passes them only to `createNodes`.
   */
  public readRegisteredOptions(nxConfiguration: unknown): unknown {
    const { plugins } = this.toRecord(nxConfiguration);

    if (!this.isUnknownArray(plugins)) {
      return undefined;
    }

    const registration = plugins
      .map((entry) => this.toRecord(entry))
      .find(({ plugin }) => plugin === CODEPENDIX_NX_PLUGIN_NAME);
    const { options } = registration ?? {};

    return options;
  }

  /**
   * Resolves the configuration path one run uses: the `configuration` option, else the path
   * read back from `nx.json`.
   */
  public resolveConfigurationPath(args: {
    configuration?: string | undefined;
    workspaceRoot: string;
  }): string {
    if (args.configuration !== undefined) {
      return this.configurationService.requireConfigurationPath(
        args.configuration,
        EXECUTOR_OPTION_SURFACE,
      );
    }

    return this.resolvePluginOptions({
      options: this.readRegisteredOptions(
        this.readNxConfiguration(args.workspaceRoot),
      ),
    }).configurationPath;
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
