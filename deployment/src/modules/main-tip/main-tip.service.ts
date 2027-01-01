import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { MERGE_QUEUE_BRANCHES } from "./main-tip.constants";

/**
 * Says where `main` is, and whether the merge queue would mind a commit on it.
 */
@Injectable()
export class MainTipService {
  // 🏗 Dependency Injection

  constructor(private readonly execution: ExecutionService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Fetches the remote's `main` and returns its tip.
   *
   * A failed fetch is not fatal: the last fetched tip stands.
   */
  public fetchTip(): string {
    const fetched = this.execution.execute([
      "git",
      "fetch",
      "--quiet",
      "origin",
      "main",
    ]);

    if (fetched.status !== 0) {
      console.error(this.execution.stderrOf(fetched).trim());
    }

    return this.execution
      .execute(["git", "rev-parse", "FETCH_HEAD"])
      .stdout.trim();
  }

  /**
   * Prints the commit checked out.
   *
   * @returns Its full hash.
   */
  public head(): string {
    return this.execution
      .requireSuccess(
        this.execution.execute(["git", "rev-parse", "HEAD"]),
        "git rev-parse HEAD",
      )
      .trim();
  }

  /** Whether the merge queue holds a group, or cannot be read just now. */
  public isQueueBusy(): boolean {
    const listed = this.execution.execute([
      "git",
      "ls-remote",
      "origin",
      MERGE_QUEUE_BRANCHES,
    ]);

    if (listed.status !== 0) {
      console.error(this.execution.stderrOf(listed).trim());

      return true;
    }

    return listed.stdout.trim() !== "";
  }
}
