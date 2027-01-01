import { setTimeout } from "node:timers/promises";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { MainTipService } from "../main-tip/main-tip.service";

import {
  LAND_COMMIT_MESSAGE,
  LAND_POLL_LIMIT,
  LAND_POLL_MILLISECONDS,
  NOTHING_MESSAGE,
  OUTCOME_MESSAGES,
  TIMEOUT_MESSAGE,
  WAITING_MESSAGE,
} from "./land-commit.constants";

import type { LandOutcome } from "./land-commit.types";
import type { Command } from "@codebase/processes";

/**
 * Commits what the reports wrote and lands it on the current `main`.
 *
 * A commit on `main` restarts every queued merge group, so it waits for the
 * queue to empty first.
 */
@Injectable()
export class LandCommitService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly mainTipService: MainTipService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Commits every changed file, or reports that none changed. */
  private commitChanges(): boolean {
    this.execution.requireSuccess(
      this.execution.execute(["git", "add", "--all"]),
      "git add --all",
    );

    if (this.succeeds(["git", "diff", "--cached", "--quiet"])) {
      return false;
    }

    this.execution.requireSuccess(
      this.execution.execute([
        "env",
        "HUSKY=0",
        "git",
        "commit",
        "--quiet",
        "--message",
        LAND_COMMIT_MESSAGE,
      ]),
      "git commit",
    );

    return true;
  }

  /** Whether a rebase stopped on files both sides changed. */
  private hasConflicts(): boolean {
    const listed = this.execution.execute([
      "git",
      "diff",
      "--name-only",
      "--diff-filter=U",
    ]);

    return listed.stdout.trim() !== "";
  }

  /** Moves the commit onto `tip` and pushes it. */
  private landOn(tip: string): LandOutcome {
    if (!this.succeeds(["env", "HUSKY=0", "git", "rebase", "--quiet", tip])) {
      if (this.hasConflicts()) return "conflicted";

      throw new Error(`❌ git rebase ${tip} failed`);
    }

    if (
      this.succeeds([
        "env",
        "HUSKY=0",
        "git",
        "push",
        "origin",
        "HEAD:refs/heads/main",
      ])
    ) {
      return "landed";
    }

    if (this.mainTipService.fetchTip() === tip) {
      throw new Error("❌ git push origin HEAD:refs/heads/main was rejected");
    }

    return "retry";
  }

  /** Lands the commit if the merge queue is empty. */
  private landWhenFree(): LandOutcome {
    return this.mainTipService.isQueueBusy()
      ? "retry"
      : this.landOn(this.mainTipService.fetchTip());
  }

  /** Runs a command, streaming its output, and reports whether it succeeded. */
  private succeeds(command: Command): boolean {
    return this.execution.execute(command, { output: "inherit" }).status === 0;
  }

  // 🌎 Public Methods

  /** Commits the reports and lands them. Returns the exit code. */
  public async run(): Promise<number> {
    if (!this.commitChanges()) {
      console.info(NOTHING_MESSAGE);

      return 0;
    }

    for (let look = 0; look < LAND_POLL_LIMIT; look += 1) {
      const outcome = this.landWhenFree();

      if (outcome !== "retry") {
        console.info(OUTCOME_MESSAGES[outcome]);

        return 0;
      }

      if (look === 0) console.info(WAITING_MESSAGE);
      await setTimeout(LAND_POLL_MILLISECONDS);
    }

    console.error(TIMEOUT_MESSAGE);

    return 1;
  }
}
