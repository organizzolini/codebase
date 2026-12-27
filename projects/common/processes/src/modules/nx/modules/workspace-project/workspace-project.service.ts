import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  ConfigurationFileMissingError,
  PACKAGE_JSON_FILENAME,
  PROJECT_JSON_FILENAME,
} from "./workspace-project.constants";

import type {
  FindWorkspaceProjectArguments,
  IsProjectArguments,
} from "./workspace-project.types";

/**
 * Finds the project that stands for the workspace, for every Nx plugin that infers a target covering it all.
 */
@Injectable()
export class WorkspaceProjectService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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

    do {
      folder = path.posix.dirname(folder);

      if (this.isProject({ projectRoot: folder, workspaceRoot })) return folder;
    } while (folder !== ".");

    return undefined;
  }

  /**
   * Whether a folder is an Nx project. A `package.json` counts only if it names a package; an unnamed one would break the graph.
   */
  isProject({ projectRoot, workspaceRoot }: IsProjectArguments): boolean {
    const folder = path.join(workspaceRoot, projectRoot);

    return (
      existsSync(path.join(folder, PROJECT_JSON_FILENAME)) ||
      this.isNamedPackage(path.join(folder, PACKAGE_JSON_FILENAME))
    );
  }
}
