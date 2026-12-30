import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { logger } from "@nx/devkit";
import ignore from "ignore";

import { ExecutionService, GIT_LOCATION_VARIABLES } from "@codebase/processes";

import {
  CHECK_IGNORE_ARGUMENTS,
  NO_REPOSITORY,
  NX_IGNORE_FILENAME,
} from "./ignored-files.constants";

/**
 * Says which files git or Nx ignores. Nx hashes none of those, so a cached task cannot see one change.
 */
@Injectable()
export class IgnoredFilesService {
  // 🏗 Dependency Injection

  constructor(private readonly executionService: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether a `.nxignore` from the root to the file's folder matches it. A deeper one's `!` is not heeded: that only leaves more uncached.
   */
  private isIgnoredByNx(file: string, workspaceRoot: string): boolean {
    const segments = file.split("/");

    return segments.some((_segment, depth) => {
      const rules = path.join(
        workspaceRoot,
        ...segments.slice(0, depth),
        NX_IGNORE_FILENAME,
      );

      return (
        existsSync(rules) &&
        ignore()
          .add(readFileSync(rules, "utf8"))
          .ignores(segments.slice(depth).join("/"))
      );
    });
  }

  /**
   * The files git ignores, asked at once. None outside a repository; every one when git cannot say.
   */
  private listIgnoredByGit(
    files: readonly string[],
    workspaceRoot: string,
  ): ReadonlySet<string> {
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

  // 🌎 Public Methods

  /** The files git or Nx ignores, all told from the workspace root. */
  list(files: readonly string[], workspaceRoot: string): ReadonlySet<string> {
    if (files.length === 0) return new Set();

    const ignoredByGit = this.listIgnoredByGit(files, workspaceRoot);

    return new Set(
      files.filter(
        (file) =>
          ignoredByGit.has(file) || this.isIgnoredByNx(file, workspaceRoot),
      ),
    );
  }
}
