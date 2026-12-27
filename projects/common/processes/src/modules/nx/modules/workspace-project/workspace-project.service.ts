import { existsSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  ConfigurationFileMissingError,
  NX_MANIFEST,
  PACKAGE_JSON_FILENAME,
  PACKAGE_JSON_PLUGIN,
  PackageJsonPluginMissingError,
  PROJECT_JSON_FILENAME,
} from "./workspace-project.constants";

import type {
  FindProjectsArguments,
  FindWorkspaceProjectArguments,
  PackageJsonPlugin,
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
      this.loadPackageJsonPlugin(workspaceRoot);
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

  /** Nx's own reader of package globs, which no version of Nx promises to keep. */
  private loadPackageJsonPlugin(workspaceRoot: string): PackageJsonPlugin {
    const require = createRequire(import.meta.url);
    // From the workspace's Nx, else the one beside this code.
    const locate = (file: string): string =>
      require.resolve(file, { paths: [workspaceRoot, import.meta.dirname] });
    let cause: unknown;

    try {
      const { buildPackageJsonPatterns, buildPackageJsonWorkspacesMatcher } =
        require(locate(PACKAGE_JSON_PLUGIN)) as Partial<PackageJsonPlugin>;

      if (buildPackageJsonPatterns && buildPackageJsonWorkspacesMatcher) {
        return { buildPackageJsonPatterns, buildPackageJsonWorkspacesMatcher };
      }
    } catch (error: unknown) {
      cause = error;
    }

    const { version } = require(locate(NX_MANIFEST)) as {
      version: string;
    };

    throw new PackageJsonPluginMissingError({ cause, version });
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
    let folder = path.relative(workspaceRoot, location).replaceAll("\\", "/");

    if (
      folder.startsWith("../") ||
      !statSync(location, { throwIfNoEntry: false })?.isFile()
    ) {
      throw new ConfigurationFileMissingError(configurationPath);
    }

    const isProject = this.buildProjectCheck(workspaceRoot);

    do {
      folder = path.posix.dirname(folder);

      if (isProject(folder)) return folder;
    } while (folder !== ".");

    return undefined;
  }

  /**
   * The folders of the matched manifests that are Nx projects. A target on another, such as a
   * fixture's, would add a project.
   */
  findProjects({ files, workspaceRoot }: FindProjectsArguments): string[] {
    const folders = new Set(files.map((file) => path.posix.dirname(file)));

    return [...folders].filter(this.buildProjectCheck(workspaceRoot));
  }
}
