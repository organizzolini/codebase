import { existsSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  ConfigurationFileMissingError,
  NX_MANIFEST,
  NxFunctionsMissingError,
  PACKAGE_JSON_FILENAME,
  PACKAGE_JSON_PLUGIN,
  PROJECT_JSON_FILENAME,
  PROJECT_MANIFEST_GLOB,
  WORKSPACE_CONTEXT,
} from "./workspace-project.constants";

import type {
  FindProjectsArguments,
  FindWorkspaceProjectArguments,
  LoadFromNxArguments,
  PackageJsonPlugin,
  WorkspaceContext,
} from "./workspace-project.types";

/**
 * Finds the projects an Nx plugin may infer targets onto, and the one that stands for the workspace.
 */
@Injectable()
export class WorkspaceProjectService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Judges a folder as Nx does: by its `project.json`, or by a `package.json` that Nx's
   * own plugin takes for a package of the workspace.
   */
  private buildProjectCheck(
    workspaceRoot: string,
  ): (projectRoot: string) => boolean {
    const { buildPackageJsonPatterns, buildPackageJsonWorkspacesMatcher } =
      this.loadFromNx<PackageJsonPlugin>({
        functionNames: [
          "buildPackageJsonPatterns",
          "buildPackageJsonWorkspacesMatcher",
        ],
        module: PACKAGE_JSON_PLUGIN,
        workspaceRoot,
      });
    const isWorkspacePackage = buildPackageJsonWorkspacesMatcher(
      buildPackageJsonPatterns(workspaceRoot),
    );

    return (projectRoot) => {
      const manifest = path.posix.join(projectRoot, PACKAGE_JSON_FILENAME);

      return (
        existsSync(
          path.join(workspaceRoot, projectRoot, PROJECT_JSON_FILENAME),
        ) ||
        (existsSync(path.join(workspaceRoot, manifest)) &&
          isWorkspacePackage(manifest))
      );
    };
  }

  /** Climbs from a folder of the workspace to the first that is a project. */
  private climbToProject(
    folder: string,
    isProject: (projectRoot: string) => boolean,
  ): string | undefined {
    if (isProject(folder)) return folder;

    return folder === "."
      ? undefined
      : this.climbToProject(path.posix.dirname(folder), isProject);
  }

  /** Nx's own functions, which no version of Nx promises to keep. */
  private loadFromNx<Functions extends object>({
    functionNames,
    module,
    workspaceRoot,
  }: LoadFromNxArguments<Extract<keyof Functions, string>>): Functions {
    const require = createRequire(import.meta.url);
    // From the workspace's Nx, else the one beside this code.
    const locate = (file: string): string =>
      require.resolve(file, { paths: [workspaceRoot, import.meta.dirname] });
    let cause: unknown;

    try {
      const loaded = require(locate(module)) as Functions;

      if (functionNames.every((name) => name in loaded)) return loaded;
    } catch (error: unknown) {
      cause = error;
    }

    const { version } = require(locate(NX_MANIFEST)) as {
      version: string;
    };

    throw new NxFunctionsMissingError({
      cause,
      functionNames,
      module,
      version,
    });
  }

  // 🌎 Public Methods

  /**
   * The deepest project holding the workspace configuration, `.` for the root's, if one does. Asks the disk, as Nx may name only some projects.
   */
  find({
    configurationPath,
    workspaceRoot,
  }: FindWorkspaceProjectArguments): string | undefined {
    const location = path.resolve(workspaceRoot, configurationPath);
    const file = path.relative(workspaceRoot, location).replaceAll("\\", "/");

    if (
      file.startsWith("../") ||
      !statSync(location, { throwIfNoEntry: false })?.isFile()
    ) {
      throw new ConfigurationFileMissingError(configurationPath);
    }

    return this.climbToProject(
      path.posix.dirname(file),
      this.buildProjectCheck(workspaceRoot),
    );
  }

  /**
   * The folders of the matched manifests that are Nx projects. A target on another, such as a
   * fixture's, would add a project.
   */
  findProjects({ files, workspaceRoot }: FindProjectsArguments): string[] {
    const folders = new Set(files.map((file) => path.posix.dirname(file)));

    return [...folders].filter(this.buildProjectCheck(workspaceRoot));
  }

  /**
   * The folder of every project, asked of the daemon when one runs, as a plugin worker's own
   * list is stale.
   */
  async listCurrentProjects(workspaceRoot: string): Promise<string[]> {
    const { globWithWorkspaceContext } = this.loadFromNx<WorkspaceContext>({
      functionNames: ["globWithWorkspaceContext"],
      module: WORKSPACE_CONTEXT,
      workspaceRoot,
    });

    return this.findProjects({
      files: await globWithWorkspaceContext(workspaceRoot, [
        PROJECT_MANIFEST_GLOB,
      ]),
      workspaceRoot,
    });
  }

  /**
   * The folder of every project, for a caller Nx hands no files. It starts no daemon, and a
   * plugin's `createNodes` needs `listCurrentProjects`.
   */
  listProjects(workspaceRoot: string): string[] {
    const { globWithWorkspaceContextSync } = this.loadFromNx<WorkspaceContext>({
      functionNames: ["globWithWorkspaceContextSync"],
      module: WORKSPACE_CONTEXT,
      workspaceRoot,
    });

    return this.findProjects({
      files: globWithWorkspaceContextSync(workspaceRoot, [
        PROJECT_MANIFEST_GLOB,
      ]),
      workspaceRoot,
    });
  }
}
