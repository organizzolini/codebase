import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { OptionsService } from "../options/options.service";

import { TargetsService } from "./modules/targets/targets.service";
import {
  PACKAGE_JSON_FILENAME,
  PROJECT_JSON_FILENAME,
} from "./plugin.constants";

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
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The deepest project holding the workspace configuration, which stands for the workspace. */
  private findWorkspaceProject(
    configurationPath: string | undefined,
    projectRoots: readonly string[],
  ): string | undefined {
    return projectRoots
      .filter((root) => configurationPath?.startsWith(`${root}/`))
      .toSorted((first, second) => second.length - first.length)[0];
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

  /** The folders Nx matched that are projects holding a configuration. */
  private selectProjectRoots(
    args: InferTargetsArguments,
    projectConfigurationPath: string,
  ): string[] {
    const folders = new Set(
      args.projectFiles.map((file) => path.posix.dirname(file)),
    );

    return [...folders].filter(
      (projectRoot) =>
        this.isProject({ projectRoot, workspaceRoot: args.workspaceRoot }) &&
        existsSync(
          path.join(args.workspaceRoot, projectRoot, projectConfigurationPath),
        ),
    );
  }

  // 🌎 Public Methods

  /**
   * Infers both targets onto each project holding a configuration at the
   * configured path, reading options once per workspace.
   */
  public async inferTargets(
    args: InferTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const pluginOptions = this.optionsService.resolvePluginOptions(
      args.options,
    );
    const projectRoots = this.selectProjectRoots(
      args,
      pluginOptions.projectConfigurationPath,
    );
    const workspaceProject = this.findWorkspaceProject(
      pluginOptions.configurationPath,
      projectRoots,
    );

    return new Map(
      await Promise.all(
        projectRoots.map(
          async (projectRoot) =>
            [
              projectRoot,
              await this.targetsService.buildTargets({
                isWorkspace: projectRoot === workspaceProject,
                pluginOptions,
                projectRoot,
                workspaceRoot: args.workspaceRoot,
              }),
            ] as const,
        ),
      ),
    );
  }
}
