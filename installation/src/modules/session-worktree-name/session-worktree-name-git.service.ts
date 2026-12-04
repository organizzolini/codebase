import { Injectable } from "@nestjs/common";

import { GitService } from "@codebase/processes";

import type { GitResult } from "./session-worktree-name.types";

/**
 * Runs `git` in the workspace root.
 *
 * The one place this module starts a process, so its command tests can fake
 * `git` while the rest runs for real over a workspace on disk.
 */
@Injectable()
export class SessionWorktreeNameGitService {
  // 🏗 Dependency Injection

  constructor(private readonly git: GitService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Runs `git` with these arguments in the current directory, returning whether
   * it started, its status, and its output.
   */
  public run(args: readonly string[]): GitResult {
    const result = this.git.run([...args], {
      cwd: process.cwd(),
    });

    // A `git` that never started fails with a system code, such as ENOENT; one
    // killed by a signal did start, and its exit is reported as a failure.
    return {
      available: result.failure?.code === undefined,
      status: result.status,
      stdout: result.stdout,
    };
  }
}
