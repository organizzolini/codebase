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

  /** Fetches the remote's `main` and returns its tip. */
  public fetchTip(): string {
    this.execution.requireSuccess(
      this.execution.execute(["git", "fetch", "--quiet", "origin", "main"]),
      "git fetch origin main",
    );

    return this.execution
      .requireSuccess(
        this.execution.execute(["git", "rev-parse", "FETCH_HEAD"]),
        "git rev-parse FETCH_HEAD",
      )
      .trim();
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
