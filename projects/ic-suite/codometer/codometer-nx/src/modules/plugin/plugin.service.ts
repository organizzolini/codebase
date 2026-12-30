import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { WorkspaceProjectService } from "@codebase/processes";

import { OptionsService } from "../options/options.service";

import {
  BUILD_TARGET_NAME,
  MEASURE_BUILD_MARKDOWN_PATH,
  MEASURE_BUILD_REPORT_PATH,
  MEASURE_INPUT,
} from "./plugin.constants";

import type { CodometerPluginOptions } from "../options/options.types";
import type {
  InferredTarget,
  InferredTargets,
  InferTargetsArguments,
  WorkspaceTargetArguments,
} from "./plugin.types";

/**
 * Everything this plugin does, behind one injectable.
 *
 * Nx calls plugins from module-level functions with no injection of their own,
 * so the bare entry point in `index.ts` builds nothing itself — it resolves
 * this service and hands it the arguments.
 */
@Injectable()
export class PluginService {
  // 🏗 Dependency Injection

  constructor(
    private readonly optionsService: OptionsService,
    private readonly workspaceProjectService: WorkspaceProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Puts the whole repository's compare target on the project holding its configuration. */
  private addWorkspaceTarget(
    targetsByProjectRoot: Map<string, InferredTargets>,
    { configurationPath, workspaceRoot }: WorkspaceTargetArguments,
    { compareTargetName }: CodometerPluginOptions,
  ): void {
    const workspaceProject = this.workspaceProjectService.find({
      configurationPath,
      workspaceRoot,
    });

    if (workspaceProject === undefined) {
      return;
    }

    targetsByProjectRoot.set(workspaceProject, {
      ...targetsByProjectRoot.get(workspaceProject),
      [compareTargetName]: this.buildCompareTarget(configurationPath),
    });
  }

  /**
   * The change report of one project, or of the whole repository without one. Never cached,
   * since it reads git history.
   */
  private buildCompareTarget(
    configurationPath: string,
    projectDirectory?: string,
  ): InferredTarget {
    return {
      cache: false,
      executor: "@codometer/nx:compare",
      options: {
        config: configurationPath,
        ...(projectDirectory !== undefined && { projectDirectory }),
      },
    };
  }

  /**
   * The build gate: `--check weigh` waits for the build, since sizes are read from its output.
   */
  private buildMeasureBuildTarget(
    pluginOptions: CodometerPluginOptions,
  ): InferredTarget {
    return {
      cache: true,
      configurations: {
        check: { check: "weigh" },
        write: { outputMarkdown: true },
      },
      defaultConfiguration: "check",
      dependsOn: [BUILD_TARGET_NAME],
      executor: "@codometer/nx:measure",
      inputs: [
        "production",
        "^production",
        `!{projectRoot}/${MEASURE_BUILD_REPORT_PATH}`,
        ...pluginOptions.inputs,
      ],
      options: {
        config: pluginOptions.projectConfigurationPath,
        outputJson: true,
      },
      outputs: [
        `{projectRoot}/${MEASURE_BUILD_REPORT_PATH}`,
        `{projectRoot}/${MEASURE_BUILD_MARKDOWN_PATH}`,
      ],
    };
  }

  /**
   * The source gate: `--check limits` measures the source alone, needing no build.
   */
  private buildMeasureTarget(
    pluginOptions: CodometerPluginOptions,
  ): InferredTarget {
    return {
      cache: true,
      configurations: { check: {} },
      defaultConfiguration: "check",
      executor: "@codometer/nx:measure",
      inputs: [MEASURE_INPUT, ...pluginOptions.inputs],
      options: {
        check: "limits",
        config: pluginOptions.projectConfigurationPath,
      },
      outputs: [],
    };
  }

  /** The targets of a project that holds its own configuration. */
  private buildProjectTargets(
    projectRoot: string,
    pluginOptions: CodometerPluginOptions,
  ): InferredTargets {
    const { compareTargetName, configurationPath } = pluginOptions;

    return {
      [pluginOptions.measureBuildTargetName]:
        this.buildMeasureBuildTarget(pluginOptions),
      [pluginOptions.measureTargetName]: this.buildMeasureTarget(pluginOptions),
      ...(configurationPath !== undefined && {
        [compareTargetName]: this.buildCompareTarget(
          configurationPath,
          projectRoot,
        ),
      }),
    };
  }

  /** The folders among the matched files that are Nx projects. */
  private findProjects({
    projectFiles,
    workspaceRoot,
  }: InferTargetsArguments): string[] {
    return [
      ...new Set(projectFiles.map((file) => path.posix.dirname(file))),
    ].filter((projectRoot) =>
      this.workspaceProjectService.isProject({ projectRoot, workspaceRoot }),
    );
  }

  /** The measure targets, and compare's own, of each project holding a configuration. */
  private inferProjectTargets(
    projectRoots: readonly string[],
    workspaceRoot: string,
    pluginOptions: CodometerPluginOptions,
  ): Map<string, InferredTargets> {
    const { projectConfigurationPath } = pluginOptions;

    return new Map(
      projectRoots
        .filter((projectRoot) =>
          existsSync(
            path.join(workspaceRoot, projectRoot, projectConfigurationPath),
          ),
        )
        .map((projectRoot) => [
          projectRoot,
          this.buildProjectTargets(projectRoot, pluginOptions),
        ]),
    );
  }

  // 🌎 Public Methods

  /**
   * Infers the measure targets onto each project holding a configuration at the configured
   * path, and the compare targets once a workspace configuration is named.
   */
  public inferTargets(
    args: InferTargetsArguments,
  ): Map<string, InferredTargets> {
    const pluginOptions = this.optionsService.resolvePluginOptions(
      args.options,
    );
    const { configurationPath } = pluginOptions;
    const { workspaceRoot } = args;
    const targetsByProjectRoot = this.inferProjectTargets(
      this.findProjects(args),
      workspaceRoot,
      pluginOptions,
    );

    if (configurationPath !== undefined) {
      this.addWorkspaceTarget(
        targetsByProjectRoot,
        { configurationPath, workspaceRoot },
        pluginOptions,
      );
    }

    return targetsByProjectRoot;
  }
}
