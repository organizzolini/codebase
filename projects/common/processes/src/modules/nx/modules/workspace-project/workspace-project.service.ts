import { statSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import {
  ConfigurationFileMissingError,
  ConfigurationProjectMissingError,
} from "./workspace-project.constants";

import type { FindWorkspaceProjectArguments } from "./workspace-project.types";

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

  // 🌎 Public Methods

  /**
   * The deepest project holding the workspace configuration, `.` for the root's. Asks the disk, as Nx may name only some projects.
   */
  find({
    configurationPath,
    isProject,
    workspaceRoot,
  }: FindWorkspaceProjectArguments): string {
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

      if (isProject(folder)) return folder;
    } while (folder !== ".");

    throw new ConfigurationProjectMissingError(configurationPath);
  }
}
