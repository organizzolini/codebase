import { existsSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { WorkspaceProjectService } from "@codebase/processes";

import { OptionsService } from "../options/options.service";

import { TargetsService } from "./modules/targets/targets.service";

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
    private readonly optionsService: OptionsService,
    private readonly targetsService: TargetsService,
    private readonly workspaceProjectService: WorkspaceProjectService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Infers both targets onto each project holding a configuration at the
   * configured path, and the workspace's compare onto the shared configuration's project.
   */
  public async inferTargets({
    options,
    projectFiles,
    workspaceRoot,
  }: InferTargetsArguments): Promise<Map<string, InferredTargets>> {
    const pluginOptions = this.optionsService.resolvePluginOptions(options);
    const { configurationPath, projectConfigurationPath } = pluginOptions;
    const folders = new Set(
      projectFiles.map((file) => path.posix.dirname(file)),
    );

    return await this.targetsService.buildTargets({
      pluginOptions,
      projectRoots: [...folders].filter(
        (projectRoot) =>
          existsSync(
            path.join(workspaceRoot, projectRoot, projectConfigurationPath),
          ) &&
          this.workspaceProjectService.isProject({
            projectRoot,
            workspaceRoot,
          }),
      ),
      workspaceProject:
        configurationPath === undefined
          ? undefined
          : this.workspaceProjectService.find({
              configurationPath,
              workspaceRoot,
            }),
      workspaceRoot,
    });
  }
}
