import { Injectable } from "@nestjs/common";

import { WorkspaceProjectService } from "@codebase/processes";

import { OptionsService } from "../options/options.service";

import { ComparedProjectsService } from "./modules/compared-projects/compared-projects.service";
import { TargetsService } from "./modules/targets/targets.service";

import type { BuildTargetsArguments } from "./modules/targets/targets.types";
import type { InferredTargets, InferTargetsArguments } from "./plugin.types";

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
    private readonly comparedProjectsService: ComparedProjectsService,
    private readonly optionsService: OptionsService,
    private readonly targetsService: TargetsService,
    private readonly workspaceProjectService: WorkspaceProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds every target, comparing only the projects a change report can be made of, and the whole repository on the one holding its configuration. */
  private async buildTargets(
    args: Omit<BuildTargetsArguments, "compared">,
  ): Promise<Map<string, InferredTargets>> {
    const { pluginOptions, projectRoots, workspaceRoot } = args;
    const { configurationPath, projectConfigurationPath } = pluginOptions;

    if (configurationPath === undefined) {
      return this.targetsService.buildTargets({ ...args, compared: new Set() });
    }

    const workspaceProject = this.workspaceProjectService.find({
      configurationPath,
      workspaceRoot,
    });
    const compared = await this.comparedProjectsService.find({
      configurationPath,
      projectConfigurationPath,
      projectRoots,
      workspaceProject,
      workspaceRoot,
    });
    const targetsByProjectRoot = await this.targetsService.buildTargets({
      ...args,
      compared: compared ?? new Set(),
    });

    if (compared !== undefined && workspaceProject !== undefined) {
      targetsByProjectRoot.set(workspaceProject, {
        ...targetsByProjectRoot.get(workspaceProject),
        [pluginOptions.compareTargetName]:
          this.targetsService.buildCompareTarget(configurationPath),
      });
    }

    return targetsByProjectRoot;
  }

  // 🌎 Public Methods

  /**
   * Infers the measure targets onto each project holding a configuration at the configured
   * path, and the compare targets once a workspace configuration is named.
   */
  public async inferTargets(
    args: InferTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const pluginOptions = this.optionsService.resolvePluginOptions(
      args.options,
    );
    const { namedInputs = {}, workspaceRoot } = args;

    return this.buildTargets({
      namedInputs,
      pluginOptions,
      projectRoots: this.workspaceProjectService.findProjects({
        files: args.projectFiles,
        workspaceRoot,
      }),
      workspaceRoot,
    });
  }
}
