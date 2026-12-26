import path from "node:path";

import { ConfigurationService } from "@coinagerie/input";
import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";

import { COINAGERIE_NX_PLUGIN_NAME } from "../../../options/options.constants";
import { PROJECT_FILES_INPUT } from "../../plugin.constants";

import type {
  BuildTargetsArguments,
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

  /** The glossaries a project's configuration names, as Nx outputs; none if unreadable. */
  private async readOutputs({
    pluginOptions,
    projectRoot,
    workspaceRoot,
  }: BuildTargetsArguments): Promise<string[]> {
    const directory = path.join(workspaceRoot, projectRoot);

    try {
      const files = await this.configurationService.listOutputPaths({
        configurationPath: pluginOptions.projectConfigurationPath,
        rootDirectory: directory,
        workingDirectory: directory,
      });

      return files.flatMap((file) =>
        this.toOutput(file, { directory, workspaceRoot }),
      );
    } catch (error) {
      logger.warn(
        `🪙 Declared no glossary outputs for ${projectRoot}, whose coinagerie configuration could not be read, so a cached write restores none: ${String(error)}`,
      );

      return [];
    }
  }

  /** A file as an output of its project or workspace; none outside both. */
  private toOutput(
    file: string,
    roots: { directory: string; workspaceRoot: string },
  ): string[] {
    const within = (root: string): string | undefined => {
      const relative = path.relative(root, file).replaceAll("\\", "/");

      return relative.startsWith("../") ? undefined : relative;
    };
    const inProject = within(roots.directory);

    if (inProject !== undefined) {
      return [`{projectRoot}/${inProject}`];
    }

    const inWorkspace = within(roots.workspaceRoot);

    return inWorkspace === undefined ? [] : [`{workspaceRoot}/${inWorkspace}`];
  }

  // 🌎 Public Methods

  /**
   * The measure and compare targets of one project. Measure's `write` updates
   * the glossaries its outputs name.
   */
  public async buildTargets(
    args: BuildTargetsArguments,
  ): Promise<InferredTargets> {
    const { isWorkspace, pluginOptions, projectRoot } = args;
    const { projectConfigurationPath } = pluginOptions;
    const outputs = await this.readOutputs(args);

    return {
      [pluginOptions.compareTargetName]: {
        cache: false,
        executor: `${COINAGERIE_NX_PLUGIN_NAME}:compare`,
        options: {
          projectConfigurationPath,
          ...(isWorkspace ? {} : { projectDirectory: projectRoot }),
        },
      },
      [pluginOptions.measureTargetName]: {
        cache: true,
        configurations: { check: {}, write: { write: true } },
        defaultConfiguration: "check",
        executor: `${COINAGERIE_NX_PLUGIN_NAME}:measure`,
        inputs: [
          `{projectRoot}/${projectConfigurationPath}`,
          PROJECT_FILES_INPUT,
          ...pluginOptions.inputs,
          // A restored output must be hashed; the project's files already are.
          ...outputs.filter((output) => output.startsWith("{workspaceRoot}/")),
        ],
        options: { projectConfigurationPath },
        outputs,
      },
    };
  }
}
