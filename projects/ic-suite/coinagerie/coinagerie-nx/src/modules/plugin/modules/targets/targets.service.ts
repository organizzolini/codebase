import path from "node:path";

import { ConfigurationService } from "@coinagerie/input";
import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";

import {
  ConfigurationSourcesService,
  TaskOutputsService,
} from "@codebase/processes";

import { COINAGERIE_NX_PLUGIN_NAME } from "../../../options/options.constants";
import { PROJECT_FILES_INPUT } from "../../plugin.constants";

import type { CoinageriePluginOptions } from "../../../options/options.types";
import type {
  BuildProjectTargetsArguments,
  BuildTargetsArguments,
  InferredTargets,
} from "../../plugin.types";
import type { TaskOutput } from "@codebase/processes";

/**
 * Builds the targets inferred onto a project: what each runs, hashes, and writes.
 */
@Injectable()
export class TargetsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly configurationSourcesService: ConfigurationSourcesService,
    private readonly taskOutputsService: TaskOutputsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The words changed since a base ref, of one project or of every affected one without one. */
  private buildCompareTargets(
    { compareTargetName, projectConfigurationPath }: CoinageriePluginOptions,
    imported: readonly string[],
    projectDirectory?: string,
  ): InferredTargets {
    return {
      [compareTargetName]: {
        cache: false,
        executor: `${COINAGERIE_NX_PLUGIN_NAME}:compare`,
        // Never cached, so these only tell `nx affected` what it reads.
        inputs: ["default", "^default", ...imported],
        options: {
          projectConfigurationPath,
          ...(projectDirectory !== undefined && { projectDirectory }),
        },
      },
    };
  }

  /**
   * The measure and compare targets of one project. `write` updates the
   * glossaries its outputs name. It caches only where Nx sees all it reads.
   */
  private buildProjectTargets({
    imported,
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
        imported,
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
          ...imported,
          ...pluginOptions.inputs,
          // A restored output must be hashed; the project's files already are.
          ...this.keepOutside(outputs),
        ],
        options: { projectConfigurationPath },
        outputs,
      },
    };
  }

  /** Those of a project's files kept outside it, which its own do not cover. */
  private keepOutside(files: readonly string[]): string[] {
    return files.filter((file) => file.startsWith("{workspaceRoot}/"));
  }

  /** The files git or Nx ignores: every one, said why, when git cannot say. */
  private listIgnored(
    files: readonly string[],
    workspaceRoot: string,
  ): ReadonlySet<string> {
    const { files: ignored, problem } = this.taskOutputsService.listIgnored(
      files,
      workspaceRoot,
    );

    if (problem !== undefined) {
      logger.warn(
        `🪙 Cached no coinagerie measure, as git could not say which files it ignores: ${problem}`,
      );
    }

    return ignored;
  }

  /** The glossaries a configuration names, and it with its imports: undefined where outside the workspace or unreadable. */
  private async readFiles(
    projectRoot: string,
    { pluginOptions, workspaceRoot }: BuildTargetsArguments,
  ): Promise<Record<"glossaries" | "sources", (TaskOutput | undefined)[]>> {
    const toOutputs = (files: readonly string[]): (TaskOutput | undefined)[] =>
      files.map((file) =>
        this.taskOutputsService.toOutput({ file, projectRoot, workspaceRoot }),
      );
    const directory = path.join(workspaceRoot, projectRoot);

    try {
      const glossaries = await this.configurationService.listOutputPaths({
        configurationPath: pluginOptions.projectConfigurationPath,
        rootDirectory: directory,
        workingDirectory: directory,
      });

      return {
        glossaries: toOutputs(glossaries),
        sources: toOutputs(
          this.configurationSourcesService.list(
            path.join(directory, pluginOptions.projectConfigurationPath),
          ),
        ),
      };
    } catch (error) {
      logger.warn(
        `🪙 Left the coinagerie measure of ${projectRoot} uncached, as its configuration could not be read: ${String(error)}`,
      );

      return { glossaries: [undefined], sources: [] };
    }
  }

  // 🌎 Public Methods

  /**
   * Each project's targets, and the workspace's compare. A measure reading files Nx cannot see, ignored or outside the workspace, is uncached.
   */
  public async buildTargets(
    args: BuildTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const { pluginOptions, projectRoots, workspaceProject, workspaceRoot } =
      args;
    const projects = await Promise.all(
      projectRoots.map(async (projectRoot) => ({
        ...(await this.readFiles(projectRoot, args)),
        projectRoot,
      })),
    );
    const ignored = this.listIgnored(
      projects.flatMap(({ glossaries, sources }) =>
        [...glossaries, ...sources].flatMap((file) => file?.path ?? []),
      ),
      workspaceRoot,
    );

    const targets = new Map(
      projects.map(({ glossaries, projectRoot, sources }) => [
        projectRoot,
        this.buildProjectTargets({
          imported: this.keepOutside(
            sources.flatMap((source) => source?.output ?? []),
          ),
          isCached: this.taskOutputsService.canRestore(
            [...glossaries, ...sources],
            ignored,
          ),
          isWorkspace: projectRoot === workspaceProject,
          outputs: glossaries.flatMap((glossary) => glossary?.output ?? []),
          pluginOptions,
          projectRoot,
        }),
      ]),
    );

    // It may hold no configuration of its own, and so nothing to measure.
    if (workspaceProject !== undefined && !targets.has(workspaceProject)) {
      targets.set(
        workspaceProject,
        this.buildCompareTargets(pluginOptions, []),
      );
    }

    return targets;
  }
}
