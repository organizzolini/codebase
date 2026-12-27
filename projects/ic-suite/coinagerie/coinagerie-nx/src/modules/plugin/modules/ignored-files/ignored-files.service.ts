import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";

import { ExecutionService, GIT_LOCATION_VARIABLES } from "@codebase/processes";

import {
  CHECK_IGNORE_ARGUMENTS,
  NO_REPOSITORY,
} from "./ignored-files.constants";

/**
 * Says which files git ignores. Nx hashes none of those, so a cached task cannot see one change.
 */
@Injectable()
export class IgnoredFilesService {
  // 🏗 Dependency Injection

  constructor(private readonly executionService: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * The files git ignores, asked at once and told from the workspace root. None outside a repository; every one when git cannot say.
   */
  list(files: readonly string[], workspaceRoot: string): ReadonlySet<string> {
    if (files.length === 0) return new Set();

    const { failure, status, stderr, stdout } = this.executionService.execute(
      ["git", "-C", workspaceRoot, ...CHECK_IGNORE_ARGUMENTS],
      {
        env: {
          ...this.executionService.readEnvironmentWithout(
            GIT_LOCATION_VARIABLES,
          ),
          LC_ALL: "C",
        },
        input: files.join("\0"),
        replaceEnvironment: true,
      },
    );

    // 1 is git saying it ignores none of them.
    if (failure === undefined && status <= 1) {
      return new Set(stdout.split("\0").filter((file) => file !== ""));
    }

    if (stderr.includes(NO_REPOSITORY)) return new Set();

    logger.warn(
      `🪙 Cached no coinagerie measure, as git could not say which glossaries it ignores: ${stderr.trim() || String(failure?.message)}`,
    );

    return new Set(files);
  }
}
