import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import { Injectable } from "@nestjs/common";

import { CODEPENDIX_NX_PLUGIN_NAME } from "../../plugin.constants";

import type {
  BuildTargetsArguments,
  InferredInput,
  InferredTargets,
} from "../../plugin.types";

/**
 * Builds the targets inferred onto a project: what each runs, hashes, and writes.
 */
@Injectable()
export class TargetsService {
  // 🏗 Dependency Injection

  constructor(private readonly configurationService: ConfigurationService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What a cached verdict hashes, so an edited rule or dependency is never replayed. */
  private buildInputs(args: BuildTargetsArguments): InferredInput[] {
    const { cacheInputs, configurations, pluginOptions } = args;

    return [
      "default",
      "^default",
      `{workspaceRoot}/${pluginOptions.configurationPath}`,
      `{projectRoot}/${pluginOptions.projectConfigurationPath}`,
      `{projectRoot}/${pluginOptions.projectTsconfigPath}`,
      ...configurations.inputs,
      ...cacheInputs,
    ];
  }

  /**
   * Graph files a project's `write` publishes, one option each; none if unreadable.
   */
  private async readGraphFiles(
    args: BuildTargetsArguments,
  ): Promise<Record<string, string>> {
    const { logger, pluginOptions, projectRoot, workspaceRoot } = args;

    try {
      const configuration =
        await this.configurationService.loadProjectConfiguration({
          projectConfigurationPath: pluginOptions.projectConfigurationPath,
          projectRoot: path.join(workspaceRoot, projectRoot),
        });
      const files =
        configuration === undefined
          ? []
          : this.configurationService.listProjectOutputPaths(configuration);

      return Object.fromEntries(
        files.map((file, index) => [
          `graphFile${String(index + 1)}`,
          path.posix.join(projectRoot, file),
        ]),
      );
    } catch (error) {
      logger.warn(
        `🕸️ Declared no graph outputs for ${projectRoot}, whose codependix configuration could not be read, so a cached write restores none: ${String(error)}`,
      );

      return {};
    }
  }

  // 🌎 Public Methods

  /**
   * The measure and compare targets of one project. No aggregator may depend on either: Nx would
   * forward `write` to the first.
   */
  public async buildTargets(
    args: BuildTargetsArguments,
  ): Promise<InferredTargets> {
    const { configurations, isWorkspace, pluginOptions, projectRoot } = args;
    // The workspace's write reads every project, which no inputs follow.
    const graphFiles = isWorkspace ? {} : await this.readGraphFiles(args);

    return {
      [pluginOptions.compareTargetName]: {
        cache: false,
        executor: `${CODEPENDIX_NX_PLUGIN_NAME}:compare`,
        // Never cached, so these only tell `nx affected` what it reads.
        inputs: ["default", "^default", ...configurations.inputs],
        options: {
          configuration: pluginOptions.configurationPath,
          ...(isWorkspace ? {} : { projectDirectory: projectRoot }),
        },
      },
      [pluginOptions.measureTargetName]: {
        cache: !isWorkspace && configurations.isTracked,
        configurations: {
          check: {},
          write: {
            write: true,
            ...(isWorkspace ? { workspace: true } : graphFiles),
          },
        },
        defaultConfiguration: "check",
        executor: `${CODEPENDIX_NX_PLUGIN_NAME}:measure`,
        inputs: this.buildInputs(args),
        options: { configuration: pluginOptions.configurationPath },
        // Nx drops an output whose option is unset, as each is for a check,
        // which therefore restores no graph over a newer one.
        ...(isWorkspace
          ? {}
          : {
              outputs: Object.keys(graphFiles).map(
                (name) => `{options.${name}}`,
              ),
            }),
      },
    };
  }
}
