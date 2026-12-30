import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { OptionsService } from "../options/options.service";

import {
  BUILD_TARGET_NAME,
  ConfigurationFileMissingError,
  MEASURE_BUILD_MARKDOWN_PATH,
  MEASURE_BUILD_REPORT_PATH,
  MEASURE_INPUT,
  PACKAGE_JSON_FILENAME,
  PROJECT_JSON_FILENAME,
} from "./plugin.constants";

import type { CodometerPluginOptions } from "../options/options.types";
import type {
  InferredTarget,
  InferredTargets,
  InferTargetsArguments,
  WorkspaceProjectArguments,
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

  constructor(private readonly optionsService: OptionsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Puts the whole repository's compare target on the project holding its configuration. */
  private addWorkspaceTarget(
    targetsByProjectRoot: Map<string, InferredTargets>,
    {
      configurationPath,
      projectRoots,
      workspaceRoot,
    }: WorkspaceTargetArguments,
    { compareTargetName }: CodometerPluginOptions,
  ): void {
    const workspaceProject = this.findWorkspaceProject(projectRoots, {
      configurationPath,
      workspaceRoot,
    });

    if (workspaceProject !== undefined) {
      targetsByProjectRoot.set(workspaceProject, {
        ...targetsByProjectRoot.get(workspaceProject),
        [compareTargetName]: this.buildCompareTarget(configurationPath),
      });
    }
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
    ].filter((projectRoot) => this.isProject({ projectRoot, workspaceRoot }));
  }

  /**
   * The deepest project holding the workspace configuration, which compares the whole repository.
   */
  private findWorkspaceProject(
    projectRoots: readonly string[],
    { configurationPath, workspaceRoot }: WorkspaceProjectArguments,
  ): string | undefined {
    const configuration = path.join(workspaceRoot, configurationPath);

    if (!statSync(configuration, { throwIfNoEntry: false })?.isFile()) {
      throw new ConfigurationFileMissingError(configurationPath);
    }

    return projectRoots
      .filter(
        (root) => root === "." || configurationPath.startsWith(`${root}/`),
      )
      .toSorted((left, right) => right.length - left.length)[0];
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

  /** Whether a `package.json` names a package, which is what makes it a project. */
  private isNamedPackage(manifestPath: string): boolean {
    try {
      const manifest: unknown = JSON.parse(readFileSync(manifestPath, "utf8"));

      return (
        typeof manifest === "object" &&
        manifest !== null &&
        "name" in manifest &&
        typeof manifest.name === "string" &&
        manifest.name !== ""
      );
    } catch {
      return false;
    }
  }

  /**
   * Whether a folder is an Nx project. A `package.json` counts only if it names a package; an unnamed one would break the graph.
   */
  private isProject(args: {
    projectRoot: string;
    workspaceRoot: string;
  }): boolean {
    const folder = path.join(args.workspaceRoot, args.projectRoot);

    return (
      existsSync(path.join(folder, PROJECT_JSON_FILENAME)) ||
      this.isNamedPackage(path.join(folder, PACKAGE_JSON_FILENAME))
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
    const projectRoots = this.findProjects(args);
    const targetsByProjectRoot = this.inferProjectTargets(
      projectRoots,
      workspaceRoot,
      pluginOptions,
    );

    if (configurationPath !== undefined) {
      this.addWorkspaceTarget(
        targetsByProjectRoot,
        { configurationPath, projectRoots, workspaceRoot },
        pluginOptions,
      );
    }

    return targetsByProjectRoot;
  }
}
