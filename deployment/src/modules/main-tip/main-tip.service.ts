import fs from "node:fs";
import { setTimeout } from "node:timers/promises";

import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { ExecutionService } from "@codebase/processes";

import {
  MERGE_QUEUE_BRANCHES,
  QUEUE_POLL_LIMIT,
  QUEUE_POLL_MILLISECONDS,
  superseded,
  SUPERSEDED_LINE,
  WAITING_MESSAGE,
} from "./main-tip.constants";

import type { Environment } from "../../deployment.types";

/**
 * Notices when `main` has moved during a release run, and steps the run aside.
 *
 * A newer merge gets its own release run, releasing everything this one would,
 * so a run that finds `main` moved steps aside rather than fail on a rejected
 * push.
 */
@Injectable()
export class MainTipService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configService: ConfigService<Environment>,
    private readonly execution: ExecutionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the merge queue holds a group, or cannot be read just now. */
  private isQueueBusy(): boolean {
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

  // 🌎 Public Methods

  /**
   * Waits until the merge queue empties, `main` moves, or a group would have
   * timed out, then reports whether `main` moved.
   */
  public async hasMovedAfterQueueWait(base: string): Promise<boolean> {
    for (let look = 0; look < QUEUE_POLL_LIMIT; look += 1) {
      if (!this.isQueueBusy() || this.hasMovedFrom(base)) {
        break;
      }

      if (look === 0) console.info(WAITING_MESSAGE);
      await setTimeout(QUEUE_POLL_MILLISECONDS);
    }

    return this.hasMovedFrom(base);
  }

  /**
   * Reports whether the remote's `main` has moved off `base`.
   *
   * A failed fetch is not fatal: the comparison against `FETCH_HEAD` decides.
   */
  public hasMovedFrom(base: string): boolean {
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

    const tip = this.execution.execute(["git", "rev-parse", "FETCH_HEAD"]);

    return tip.stdout.trim() !== base;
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

  /**
   * Sets `RELEASE_SUPERSEDED=true`, which every later release step skips on, and says why.
   *
   * @param base - The commit this run started from.
   */
  public stepAsideFrom(base: string): void {
    const environmentFile = this.execution.requireVariable(
      "GITHUB_ENV",
      this.configService.get("GITHUB_ENV", { infer: true }),
    );

    fs.appendFileSync(environmentFile, SUPERSEDED_LINE);
    const from = this.execution.execute(["git", "rev-parse", "--short", base]);
    const to = this.execution.execute([
      "git",
      "rev-parse",
      "--short",
      "FETCH_HEAD",
    ]);
    console.info(superseded(from.stdout.trim(), to.stdout.trim()));
  }
}
