import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import {
  FROZEN_INSTALL_ARGUMENTS,
  PACKAGE_MANAGER_BINARY,
} from "./lockfile.constants";

import type { FrozenInstallResult } from "./lockfile.types";

/**
 * Asks pnpm whether the lockfile still agrees with the manifests.
 *
 * pnpm rather than a rule written out again here: what "in sync" means is a
 * property of the resolver, and a second opinion would be a second definition
 * to keep in step with the first.
 */
@Injectable()
export class LockfileService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Runs one candidate pnpm, merging both of its streams. */
  private runFrozenInstall(packageManagerPath: string): FrozenInstallResult {
    const completion = this.execution.execute([
      packageManagerPath,
      ...FROZEN_INSTALL_ARGUMENTS,
    ]);

    // A pnpm that never started, or was stopped, fails with a system code; a signal has none.
    if (completion.failure?.code !== undefined) {
      return { available: false, output: "", succeeded: false };
    }

    return {
      available: true,
      output: `${completion.stdout}${completion.stderr}`.trim(),
      succeeded: completion.status === 0,
    };
  }

  // 🌎 Public Methods

  /**
   * Runs `pnpm install --frozen-lockfile --lockfile-only`: the bare name, then
   * the Node's own directory, as a git hook may lack pnpm on its path.
   */
  public checkLockfile(): FrozenInstallResult {
    const onPath = this.runFrozenInstall(PACKAGE_MANAGER_BINARY);

    if (onPath.available) {
      return onPath;
    }

    return this.runFrozenInstall(
      path.join(path.dirname(process.execPath), PACKAGE_MANAGER_BINARY),
    );
  }
}
