import path from "node:path";

import { ConfigurationService } from "@coinagerie/input";
import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";

import { COINAGERIE_NX_PLUGIN_NAME } from "../../../options/options.constants";
import { PROJECT_FILES_INPUT } from "../../plugin.constants";
import { IgnoredFilesService } from "../ignored-files/ignored-files.service";

import type { CoinageriePluginOptions } from "../../../options/options.types";
import type {
  BuildProjectTargetsArguments,
  BuildTargetsArguments,
  InferredTargets,
} from "../../plugin.types";

/**
 * Builds the targets inferred onto a project: what each runs, hashes, and writes.
 */
@Injectable()
export class TargetsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly ignoredFilesService: IgnoredFilesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The words changed since a base ref, of one project or of every affected one without one. */
  private buildCompareTargets(
    { compareTargetName, projectConfigurationPath }: CoinageriePluginOptions,
    projectDirectory?: string,
  ): InferredTargets {
    return {
      [compareTargetName]: {
        cache: false,
        executor: `${COINAGERIE_NX_PLUGIN_NAME}:compare`,
        options: {
          projectConfigurationPath,
          ...(projectDirectory !== undefined && { projectDirectory }),
        },
      },
    };
  }

  /**
   * The measure and compare targets of one project. Measure's `write` updates
   * the glossaries its outputs name, and is cached only where all are hashed.
   */
  private buildProjectTargets({
    isCached,
    isWorkspace,
    outputs,
    pluginOptions,
    projectRoot,
  }: BuildProjectTargetsArguments): InferredTargets {
    const { projectConfigurationPath } = pluginOptions;

    return {
      ...this.buildCompareTargets(
        pluginOptions,
        isWorkspace ? undefined : projectRoot,
      ),
      [pluginOptions.measureTargetName]: {
        cache: isCached,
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

  /** An output as a path from the workspace root. */
  private locateOutput(output: string, projectRoot: string): string {
    return path.posix.normalize(
      output
        .replace("{projectRoot}", projectRoot)
        .replace("{workspaceRoot}", "."),
    );
  }

  /** The glossaries a project's configuration names, as Nx outputs; none if unreadable. */
  private async readOutputs(
    projectRoot: string,
    { pluginOptions, workspaceRoot }: BuildTargetsArguments,
  ): Promise<string[]> {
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
   * Each project's targets, and the workspace's compare. A measure whose glossary git or Nx ignores is uncached: Nx would restore an old one unseen.
   */
  public async buildTargets(
    args: BuildTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const { pluginOptions, projectRoots, workspaceProject, workspaceRoot } =
      args;
    const projects = await Promise.all(
      projectRoots.map(async (projectRoot) => {
        const outputs = await this.readOutputs(projectRoot, args);
        const glossaries = outputs.map((output) =>
          this.locateOutput(output, projectRoot),
        );

        return { glossaries, outputs, projectRoot };
      }),
    );
    const ignored = this.ignoredFilesService.list(
      projects.flatMap(({ glossaries }) => glossaries),
      workspaceRoot,
    );

    const targets = new Map(
      projects.map(({ glossaries, outputs, projectRoot }) => [
        projectRoot,
        this.buildProjectTargets({
          isCached: !glossaries.some((glossary) => ignored.has(glossary)),
          isWorkspace: projectRoot === workspaceProject,
          outputs,
          pluginOptions,
          projectRoot,
        }),
      ]),
    );

    // It may hold no configuration of its own, and so nothing to measure.
    if (workspaceProject !== undefined && !targets.has(workspaceProject)) {
      targets.set(workspaceProject, this.buildCompareTargets(pluginOptions));
    }

    return targets;
  }
}
