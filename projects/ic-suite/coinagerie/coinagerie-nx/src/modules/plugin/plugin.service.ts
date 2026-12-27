import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { WorkspaceProjectService } from "@codebase/processes";

import { OptionsService } from "../options/options.service";

import { TargetsService } from "./modules/targets/targets.service";
import {
  PACKAGE_JSON_FILENAME,
  PROJECT_JSON_FILENAME,
} from "./plugin.constants";

import type { CoinageriePluginOptions } from "../options/options.types";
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

  /**
   * Whether a folder is an Nx project holding a configuration. An unnamed `package.json` makes none; it would break the graph.
   */
  private isConfiguredProject(
    projectRoot: string,
    { projectConfigurationPath }: CoinageriePluginOptions,
    workspaceRoot: string,
  ): boolean {
    const folder = path.join(workspaceRoot, projectRoot);

    return (
      existsSync(path.join(folder, projectConfigurationPath)) &&
      (existsSync(path.join(folder, PROJECT_JSON_FILENAME)) ||
        this.isNamedPackage(path.join(folder, PACKAGE_JSON_FILENAME)))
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

  // 🌎 Public Methods

  /**
   * Infers both targets onto each project holding a configuration at the
   * configured path, reading options once per workspace.
   */
  public async inferTargets({
    options,
    projectFiles,
    workspaceRoot,
  }: InferTargetsArguments): Promise<Map<string, InferredTargets>> {
    const pluginOptions = this.optionsService.resolvePluginOptions(options);
    const isProject = (folder: string): boolean =>
      this.isConfiguredProject(folder, pluginOptions, workspaceRoot);
    const folders = new Set(
      projectFiles.map((file) => path.posix.dirname(file)),
    );

    return await this.targetsService.buildTargets({
      pluginOptions,
      projectRoots: [...folders].filter((folder) => isProject(folder)),
      workspaceProject:
        pluginOptions.configurationPath === undefined
          ? undefined
          : this.workspaceProjectService.find({
              configurationPath: pluginOptions.configurationPath,
              isProject,
              workspaceRoot,
            }),
      workspaceRoot,
    });
  }
}
