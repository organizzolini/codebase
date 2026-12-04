import {
  appendFileSync,
  lstatSync,
  renameSync,
  rmSync,
  symlinkSync,
  unlinkSync,
} from "node:fs";
import { setTimeout } from "node:timers/promises";

import { Injectable } from "@nestjs/common";

import { ExecutionService, GitService } from "@codebase/processes";

import {
  OPENWIKI_ARGUMENTS,
  OPENWIKI_ATTEMPTS,
  OPENWIKI_COMMITTED_PATHS,
  OPENWIKI_EXECUTABLE,
  OPENWIKI_LEFTOVER_FILE,
  OPENWIKI_LINK,
  OPENWIKI_STORAGE,
  STEP_OUTPUT_VARIABLE,
  STEP_SUMMARY_VARIABLE,
} from "./refresh-documentation.constants";
import {
  classifyChanges,
  countPages,
  isComplete,
  madeProgress,
  parseChangedPaths,
  renderSummary,
  retryDelay,
  scanOutput,
} from "./refresh-documentation.utilities";

import type {
  OpenWikiAttempt,
  WikiChange,
} from "./refresh-documentation.types";

/**
 * Regenerates the OpenWiki pages under `documentation/openwiki`.
 *
 * Runs from the workspace root, since OpenWiki writes to `openwiki` beneath the
 * working directory. It refuses a symlink there, so the root symlink gives way
 * to its target for the run.
 */
@Injectable()
export class RefreshDocumentationService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly git: GitService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Appends to the file a GitHub Actions variable names, when it names one. */
  private appendToStepFile(variable: string, text: string): void {
    const file = process.env[variable] ?? "";

    if (file === "") {
      return;
    }

    try {
      appendFileSync(file, text, "utf8");
    } catch (error: unknown) {
      process.stderr.write(
        `⚠️ Unable to write to ${variable}: ${String(error)}\n`,
      );
    }
  }

  /** Whether the run changed the wiki's pages, only its bookkeeping, or nothing. */
  private classifyWikiChanges(): WikiChange {
    const status = this.git.run([
      "status",
      "--porcelain",
      "--untracked-files=all",
      "--",
      ...OPENWIKI_COMMITTED_PATHS,
    ]);

    // A status that cannot be read is treated as a change, so a pull request opens.
    return status.status === 0
      ? classifyChanges(parseChangedPaths(status.stdout))
      : "content";
  }

  /**
   * Replaces the root `openwiki` symlink with the directory it points at.
   *
   * @returns Whether a symlink was replaced, and so must be put back.
   */
  private exposeWiki(): boolean {
    if (
      !lstatSync(OPENWIKI_LINK, { throwIfNoEntry: false })?.isSymbolicLink()
    ) {
      return false;
    }

    unlinkSync(OPENWIKI_LINK);
    renameSync(OPENWIKI_STORAGE, OPENWIKI_LINK);
    return true;
  }

  /** Writes the job summary and, after a clean run, the `wiki-changed` and page-count outputs. */
  private report(attempts: readonly OpenWikiAttempt[]): void {
    const change = attempts.some(({ succeeded }) => succeeded)
      ? this.classifyWikiChanges()
      : undefined;

    this.appendToStepFile(
      STEP_SUMMARY_VARIABLE,
      renderSummary(attempts, change),
    );

    if (change !== undefined) {
      const { refreshed, total } = countPages(attempts);

      this.appendToStepFile(
        STEP_OUTPUT_VARIABLE,
        `wiki-changed=${String(change === "content")}\npages-refreshed=${String(refreshed)}\npages-total=${String(total)}\n`,
      );
    }
  }

  /** Moves the pages back to where they are committed and restores the symlink. */
  private restoreWiki(): void {
    renameSync(OPENWIKI_LINK, OPENWIKI_STORAGE);
    symlinkSync(OPENWIKI_STORAGE, OPENWIKI_LINK);
  }

  /** Runs OpenWiki once, relaying its output as it prints and reading it afterward. */
  private async run(): Promise<OpenWikiAttempt> {
    const { failure, status, stderr, stdout } =
      await this.execution.executeAsync(
        [OPENWIKI_EXECUTABLE, ...OPENWIKI_ARGUMENTS],
        { output: "tee" },
      );

    if (failure?.code !== undefined) {
      process.stderr.write(`Error: ${failure.message}\n`);

      return {
        pages: 0,
        rateLimitResetAt: undefined,
        skipped: 0,
        succeeded: false,
        total: 0,
      };
    }

    return { ...scanOutput(stdout + stderr), succeeded: status === 0 };
  }

  /** Runs OpenWiki until no page is skipped or the attempts run out; a retry resumes skipped pages. */
  private async runWithRetries(attempts: OpenWikiAttempt[]): Promise<boolean> {
    for (let attempt = 1; ; attempt++) {
      const result = await this.run();

      attempts.push(result);

      if (isComplete(result)) {
        return true;
      }

      const delay = retryDelay(attempt, result.rateLimitResetAt, Date.now());

      if (attempt === OPENWIKI_ATTEMPTS || delay === undefined) {
        return madeProgress(attempts);
      }

      await setTimeout(delay);
    }
  }

  // 🌎 Public Methods

  /**
   * Runs OpenWiki with rate-limit-aware retries, restores the `openwiki`
   * symlink, reports the outcome, and always deletes the leftover instruction file.
   */
  public async refresh(): Promise<boolean> {
    const exposed = this.exposeWiki();
    const attempts: OpenWikiAttempt[] = [];

    try {
      return await this.runWithRetries(attempts);
    } finally {
      if (exposed) {
        this.restoreWiki();
      }

      rmSync(OPENWIKI_LEFTOVER_FILE, { force: true });
      this.report(attempts);
    }
  }
}
