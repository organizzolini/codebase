import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { setTimeout } from "node:timers/promises";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import { QUEUE_POLL_MILLISECONDS } from "../../../main-tip/main-tip.constants";
import { MainTipService } from "../../../main-tip/main-tip.service";

import {
  BUSY_LOOK_LIMIT,
  conflictMessage,
  deploymentRunsPath,
  HANDED_OVER_MESSAGE,
  LANDED_ALREADY_MESSAGE,
  LANDED_MESSAGE,
  LOOK_LIMIT,
  PENDING_REFERENCE,
  RELEASE_COMMIT_FORMAT,
  RELEASE_COMMIT_PREFIX,
  TIMEOUT_MESSAGE,
  WAITING_MESSAGE,
  waitingReleasesFilter,
} from "./land-release.constants";

import type { Environment } from "../../../../deployment.types";

/**
 * Carries release commits from the merge they release to the current `main`.
 *
 * A release tags the merged commit and keeps its own commit on a pending ref,
 * so a newer merge never stops it. Releases run one at a time, so nothing else
 * writes that ref.
 */
@Injectable()
export class LandReleaseService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
    private readonly mainTipService: MainTipService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Replays commits with `git`, or fails naming the files in conflict. */
  private apply(
    destination: string,
    args: readonly string[],
    cwd: string,
  ): void {
    const applied = this.execution.execute(["env", "HUSKY=0", "git", ...args], {
      cwd,
      output: "inherit",
    });

    if (applied.status !== 0) {
      const files = this.execution.execute(
        ["git", "diff", "--name-only", "--diff-filter=U"],
        { cwd },
      );

      throw new Error(
        conflictMessage(
          destination,
          files.stdout.trim().replaceAll("\n", ", "),
        ),
      );
    }
  }

  /** Fetches the pending release commits, or nothing when all have landed. */
  private fetchPending(): string | undefined {
    if (
      this.execution
        .executeOrThrow(["git", "ls-remote", "origin", PENDING_REFERENCE])
        .stdout.trim() === ""
    ) {
      return undefined;
    }

    // Without writing FETCH_HEAD, which `MainTipService` reads as `main`.
    this.execution.executeOrThrow([
      "git",
      "fetch",
      "--quiet",
      "--no-write-fetch-head",
      "origin",
      `+${PENDING_REFERENCE}:${PENDING_REFERENCE}`,
    ]);

    return this.execution
      .executeOrThrow(["git", "rev-parse", PENDING_REFERENCE])
      .stdout.trim();
  }

  /** Names the commit after which no pending release commit is on `main`. */
  private findLastLanded(pending: string, tip: string): string {
    const commits = this.execution
      .requireSuccess(
        this.execution.execute([
          "git",
          "log",
          "--reverse",
          "--left-right",
          `--format=${RELEASE_COMMIT_FORMAT}`,
          `${tip}...${pending}`,
        ]),
        "git log",
      )
      .split("\n")
      .map((line) => line.split("\t"));
    const landed = new Set(
      commits.filter(([side]) => side === "<").map(([, identity]) => identity),
    );
    const last = commits.findLast(
      ([side, identity]) => side === ">" && landed.has(identity),
    );

    return (
      last?.[2] ??
      this.execution
        .requireSuccess(
          this.execution.execute(["git", "merge-base", pending, tip]),
          "git merge-base",
        )
        .trim()
    );
  }

  /** Whether a newer merge's release has yet to finish. */
  private hasWaitingRelease(): boolean {
    const repository = this.execution.requireVariable(
      "GITHUB_REPOSITORY",
      this.configService.get("GITHUB_REPOSITORY", { infer: true }),
    );
    const runNumber = this.execution.requireVariable(
      "GITHUB_RUN_NUMBER",
      this.configService.get("GITHUB_RUN_NUMBER", { infer: true }),
    );
    const listed = this.execution.execute([
      "gh",
      "api",
      deploymentRunsPath(repository),
      "--jq",
      waitingReleasesFilter(runNumber),
    ]);

    if (listed.status !== 0) {
      console.error(this.execution.stderrOf(listed).trim());

      return false;
    }

    return Number(listed.stdout) > 0;
  }

  /** Lists the release commits `main` gained after the merged commit. */
  private landedAfter(merged: string, tip: string): string[] {
    return this.execution
      .executeOrThrow([
        "git",
        "log",
        "--reverse",
        "--format=%H %s",
        `${merged}..${tip}`,
      ])
      .stdout.split("\n")
      .map((line) => line.split(" "))
      .filter(([, ...subject]) =>
        subject.join(" ").startsWith(RELEASE_COMMIT_PREFIX),
      )
      .flatMap(([commit]) => commit ?? []);
  }

  /**
   * Moves the pending commits onto `main`, in a worktree since the checkout holds
   * the build being published. Returns false when `main` moved first.
   */
  private landOnMain(pending: string): boolean {
    const tip = this.mainTipService.fetchTip();
    const upstream = this.findLastLanded(pending, tip);
    const worktree = fs.mkdtempSync(
      path.join(
        this.configService.get("RUNNER_TEMP", { infer: true }) ?? os.tmpdir(),
        "land-release-",
      ),
    );

    this.execution.executeOrThrow([
      "git",
      "worktree",
      "add",
      "--quiet",
      "--detach",
      worktree,
      pending,
    ]);

    try {
      this.apply(
        "main",
        ["rebase", "--quiet", "--onto", tip, upstream],
        worktree,
      );

      return (
        this.execution.execute(
          [
            "env",
            "HUSKY=0",
            "git",
            "push",
            "--atomic",
            "origin",
            "HEAD:refs/heads/main",
            `:${PENDING_REFERENCE}`,
          ],
          { cwd: worktree, output: "inherit" },
        ).status === 0
      );
    } finally {
      this.execution.executeOrThrow([
        "git",
        "worktree",
        "remove",
        "--force",
        worktree,
      ]);
    }
  }

  // 🌎 Public Methods

  /**
   * Puts earlier releases' commits on top of the merged commit, as the local
   * `main`, so versions go on from the last release.
   */
  public carryEarlierReleases(): void {
    const workspace = process.cwd();
    const merged = this.mainTipService.head();
    const pending = this.fetchPending();
    const tip = this.mainTipService.fetchTip();
    const landed = this.landedAfter(merged, tip);

    if (landed.length > 0) {
      this.apply(merged, ["cherry-pick", ...landed], workspace);
    }

    if (pending !== undefined) {
      this.apply(
        merged,
        [
          "rebase",
          "--quiet",
          "--onto",
          this.mainTipService.head(),
          this.findLastLanded(pending, tip),
          pending,
        ],
        workspace,
      );
    }

    this.execution.executeOrThrow(["git", "checkout", "--quiet", "-B", "main"]);
  }

  /**
   * Lands the pending release commits, or leaves them to a newer release while
   * the merge queue is busy. Returns the exit code.
   */
  public async run(): Promise<number> {
    for (let look = 0; look < LOOK_LIMIT; look += 1) {
      const pending = this.fetchPending();

      if (pending === undefined) {
        console.info(LANDED_ALREADY_MESSAGE);

        return 0;
      }

      if (look >= BUSY_LOOK_LIMIT || !this.mainTipService.isQueueBusy()) {
        if (this.landOnMain(pending)) {
          console.info(LANDED_MESSAGE);

          return 0;
        }
      } else if (this.hasWaitingRelease()) {
        console.info(HANDED_OVER_MESSAGE);

        return 0;
      }

      if (look === 0) console.info(WAITING_MESSAGE);
      await setTimeout(QUEUE_POLL_MILLISECONDS);
    }

    console.error(TIMEOUT_MESSAGE);

    return 1;
  }

  /**
   * Lands the pending release commits if the merge queue is empty. Prints a
   * failure, since `run` tries again later.
   */
  public tryToLand(): void {
    try {
      const pending = this.fetchPending();

      if (
        pending !== undefined &&
        !this.mainTipService.isQueueBusy() &&
        this.landOnMain(pending)
      ) {
        console.info(LANDED_MESSAGE);
      }
    } catch (error: unknown) {
      console.error(this.execution.describeError(error));
    }
  }
}
