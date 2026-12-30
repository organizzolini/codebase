import { setTimeout } from "node:timers/promises";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import { MainTipService } from "../main-tip/main-tip.service";

import {
  deploymentRunsPath,
  LAND_COMMIT_MESSAGE,
  LAND_POLL_LIMIT,
  LAND_POLL_MILLISECONDS,
  NOTHING_MESSAGE,
  OUTCOME_MESSAGES,
  SKIP_MARKER,
  TIMEOUT_MESSAGE,
  UNFINISHED_STATUSES,
  WAITING_MESSAGE,
} from "./land-commit.constants";

import type { Environment } from "../../deployment.types";
import type { LandOutcome, ReleaseState } from "./land-commit.types";
import type { Command } from "@codebase/processes";

/**
 * Commits what the reports wrote and lands it on the current `main`.
 *
 * A commit on `main` restarts every queued merge group and makes a running
 * release step aside, so it waits for both to finish first.
 */
@Injectable()
export class LandCommitService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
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

  /** Lands the commit if no merge or release is under way. */
  private landWhenFree(): LandOutcome {
    if (this.mainTipService.isQueueBusy()) {
      return "retry";
    }

    const tip = this.mainTipService.fetchTip();

    const release = this.releaseOf(tip);

    if (release === "running") return "retry";

    return release === "failed" ? "unreleased" : this.landOn(tip);
  }

  /**
   * How the tip's release stands. One not listed yet is running, unless the
   * tip's message skipped it.
   */
  private releaseOf(tip: string): ReleaseState {
    const repository = this.execution.requireVariable(
      "GITHUB_REPOSITORY",
      this.configService.get("GITHUB_REPOSITORY", { infer: true }),
    );
    const listed = this.execution.execute([
      "gh",
      "api",
      deploymentRunsPath(repository, tip),
      "--jq",
      ".workflow_runs[] | .conclusion // .status",
    ]);

    if (listed.status !== 0) {
      console.error(this.execution.stderrOf(listed).trim());

      return "running";
    }

    const state = listed.stdout.trim();

    if (state === "") return this.skipsWorkflows(tip) ? "finished" : "running";

    if (UNFINISHED_STATUSES.has(state)) return "running";

    return state === "success" ? "finished" : "failed";
  }

  /** Whether the commit's message keeps GitHub from starting any workflow. */
  private skipsWorkflows(commit: string): boolean {
    return this.execution
      .execute(["git", "log", "-1", "--format=%B", commit])
      .stdout.includes(SKIP_MARKER);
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
