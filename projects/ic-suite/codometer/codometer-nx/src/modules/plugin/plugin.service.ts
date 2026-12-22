import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { OptionsService } from "../options/options.service";

import {
  BUILD_TARGET_NAME,
  LIMIT_INPUT,
  PACKAGE_JSON_FILENAME,
  PROJECT_JSON_FILENAME,
  WEIGH_MARKDOWN_PATH,
  WEIGH_REPORT_PATH,
} from "./plugin.constants";

import type { CodometerPluginOptions } from "../options/options.types";
import type {
  InferredTarget,
  InferredTargets,
  InferTargetsArguments,
  ProjectConfiguration,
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

  /**
   * The source gate: `--check limits` measures the source tree alone, so it needs no build, and writes nothing.
   */
  private buildLimitTarget(
    configuration: ProjectConfiguration,
  ): InferredTarget {
    return {
      cache: true,
      executor: "@codometer/nx:measure",
      inputs: [LIMIT_INPUT, ...configuration.inputs],
      options: {
        check: "limits",
        config: configuration.path,
      },
      outputs: [],
    };
  }

  /** Both targets of one project, under their registered names. */
  private buildTargets(args: {
    configuration: ProjectConfiguration;
    pluginOptions: CodometerPluginOptions;
  }): InferredTargets {
    const { limitTargetName, weighTargetName } = args.pluginOptions;

    return {
      [limitTargetName]: this.buildLimitTarget(args.configuration),
      [weighTargetName]: this.buildWeighTarget(args.configuration),
    };
  }

  /**
   * The build gate: `--check weigh` waits for the build, since sizes are read from its output.
   */
  private buildWeighTarget(
    configuration: ProjectConfiguration,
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
        `!{projectRoot}/${WEIGH_REPORT_PATH}`,
        ...configuration.inputs,
      ],
      options: {
        config: configuration.path,
        outputJson: true,
      },
      outputs: [
        `{projectRoot}/${WEIGH_REPORT_PATH}`,
        `{projectRoot}/${WEIGH_MARKDOWN_PATH}`,
      ],
    };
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

  /**
   * The configuration a project is measured with: its own file, else the
   * default one, if set, which joins the cache inputs.
   */
  private resolveConfiguration(args: {
    pluginOptions: CodometerPluginOptions;
    projectRoot: string;
    workspaceRoot: string;
  }): ProjectConfiguration | undefined {
    const { defaultConfigurationPath, inputs, projectConfigurationPath } =
      args.pluginOptions;

    if (
      existsSync(
        path.join(
          args.workspaceRoot,
          args.projectRoot,
          projectConfigurationPath,
        ),
      )
    ) {
      return { inputs, path: projectConfigurationPath };
    }

    return defaultConfigurationPath === undefined
      ? undefined
      : {
          inputs: [...inputs, `{workspaceRoot}/${defaultConfigurationPath}`],
          path: path.posix.relative(args.projectRoot, defaultConfigurationPath),
        };
  }

  // 🌎 Public Methods

  /**
   * Infers a limit and a weigh target onto each project with a configuration,
   * its own or the default, reading options once per workspace.
   */
  public inferTargets(
    args: InferTargetsArguments,
  ): Map<string, InferredTargets> {
    const pluginOptions = this.optionsService.resolvePluginOptions(
      args.options,
    );
    const targetsByProjectRoot = new Map<string, InferredTargets>();

    for (const projectFile of args.projectFiles) {
      const projectRoot = path.posix.dirname(projectFile);

      if (
        targetsByProjectRoot.has(projectRoot) ||
        !this.isProject({ projectRoot, workspaceRoot: args.workspaceRoot })
      ) {
        continue;
      }

      const configuration = this.resolveConfiguration({
        pluginOptions,
        projectRoot,
        workspaceRoot: args.workspaceRoot,
      });

      if (configuration !== undefined) {
        targetsByProjectRoot.set(
          projectRoot,
          this.buildTargets({ configuration, pluginOptions }),
        );
      }
    }

    return targetsByProjectRoot;
  }
}
