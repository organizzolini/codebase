import { setTimeout } from "node:timers/promises";

import { Injectable } from "@nestjs/common";

import { ExecutionService } from "@codebase/processes";

import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";
import {
  IN_PROGRESS_STATUS,
  IN_REVIEW_STATUS,
  TODO_STATUS,
} from "../../pull-request-status.constants";

import {
  checkRunPagesSchema,
  MERGEABILITY_ATTEMPTS,
  MERGEABILITY_INTERVAL_MILLISECONDS,
  PASSING_CONCLUSIONS,
  PULL_REQUEST_MERGEABILITY_QUERY,
  pullRequestMergeabilitySchema,
  STATUS_CHECK_NAME,
} from "./pull-request-mergeability.constants";

import type { GithubCliResult } from "../../../pull-request/modules/pull-request-github/pull-request-github.types";
import type { PullRequestResult } from "../../../pull-request/pull-request.types";
import type {
  ChecksVerdict,
  ConflictingPullRequests,
  MergeabilityVerdict,
  PullRequestMergeability,
  PullRequestSnapshot,
} from "./pull-request-mergeability.types";

/**
 * Decides which status a pull request has earned, from its state now.
 *
 * Reading live state, not the event, lets whichever workflow finishes last
 * give the right answer.
 */
@Injectable()
export class PullRequestMergeabilityService {
  // 🏗 Dependency Injection

  constructor(
    private readonly executionService: ExecutionService,
    private readonly pullRequestGithubService: PullRequestGithubService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Says why one pull request could not be evaluated. */
  private describeUnreadable(number: number, error: unknown): string {
    return `❌ Unable to evaluate pull request ${String(number)}: ${this.executionService.describeError(error)}`;
  }

  /** Judges one snapshot, reading the checks only when they decide it. */
  private judge(snapshot: PullRequestSnapshot): MergeabilityVerdict {
    if (snapshot.state !== "open") {
      return snapshot.merged
        ? { reason: "it is merged", settled: true, status: undefined }
        : {
            reason: "it closed without merging",
            settled: true,
            status: TODO_STATUS,
          };
    }

    const waiting = { settled: true, status: IN_PROGRESS_STATUS } as const;

    if (snapshot.draft) {
      return { ...waiting, reason: "it is a draft" };
    }

    // It stays unknown in the merge queue, where work must not move back.
    if (snapshot.mergeable === null) {
      return {
        reason: "GitHub has not worked out whether it conflicts",
        settled: false,
        status: undefined,
      };
    }

    if (!snapshot.mergeable) {
      return { ...waiting, reason: "it has a conflict" };
    }

    const checks = this.judgeChecks(snapshot.sha);

    return checks === "passed"
      ? {
          reason: "every check passed and nothing conflicts",
          settled: true,
          status: IN_REVIEW_STATUS,
        }
      : {
          ...waiting,
          reason: `a check is ${checks}`,
          settled: checks === "failed",
        };
  }

  /** What the newest run of every other check says. */
  private judgeChecks(sha: string): ChecksVerdict {
    const pages = checkRunPagesSchema.parse(
      JSON.parse(
        this.unwrap(
          this.pullRequestGithubService.run([
            "api",
            "--paginate",
            "--slurp",
            `repos/{owner}/{repo}/commits/${sha}/check-runs?per_page=100`,
          ]),
        ),
      ),
    );
    const runs = pages
      .flatMap((page) => page.check_runs)
      .filter((run) => run.name !== STATUS_CHECK_NAME)
      .toSorted((first, second) => first.id - second.id);
    // A rerun repeats a name, and the later entry replaces the earlier.
    const conclusions = [
      ...new Map(runs.map((run) => [run.name, run.conclusion])).values(),
    ];

    if (
      conclusions.some(
        (conclusion) =>
          conclusion !== null && !PASSING_CONCLUSIONS.has(conclusion),
      )
    ) {
      return "failed";
    }

    return conclusions.includes(null) ? "pending" : "passed";
  }

  /** Reads one pull request as it is now, or throws why it could not. */
  private readSnapshot(number: number): PullRequestSnapshot {
    return pullRequestMergeabilitySchema.parse(
      JSON.parse(
        this.unwrap(
          this.pullRequestGithubService.run([
            "api",
            `repos/{owner}/{repo}/pulls/${String(number)}`,
            "--jq",
            PULL_REQUEST_MERGEABILITY_QUERY,
          ]),
        ),
      ),
    );
  }

  /** Looks once at each pull request, and sorts them by what it says. */
  private sortByConflict(numbers: readonly number[]): ConflictingPullRequests {
    const conflicting = new Set<number>();
    const failures: string[] = [];
    const unknown: number[] = [];

    for (const number of numbers) {
      try {
        const { mergeable, state } = this.readSnapshot(number);

        if (state === "open" && mergeable === null) {
          unknown.push(number);
        } else if (state === "open" && !mergeable) {
          conflicting.add(number);
        }
      } catch (error) {
        failures.push(this.describeUnreadable(number, error));
      }
    }

    return { conflicting, failures, unknown };
  }

  /** What `gh` printed, or throws why it failed. */
  private unwrap(result: GithubCliResult): string {
    if (!result.succeeded) {
      throw new Error(this.pullRequestGithubService.describeFailure(result));
    }

    return result.standardOutput;
  }

  // 🌎 Public Methods

  /**
   * The status one pull request has earned. Looks again while the answer is
   * settling, and takes the last one if it never does.
   */
  public async evaluate(
    number: number,
  ): Promise<PullRequestResult<PullRequestMergeability>> {
    try {
      for (let attempt = 1; ; attempt += 1) {
        const snapshot = this.readSnapshot(number);
        const { reason, settled, status } = this.judge(snapshot);

        if (settled || attempt === MERGEABILITY_ATTEMPTS) {
          return {
            ok: true,
            value: { body: snapshot.body, reason, status },
          };
        }

        await setTimeout(MERGEABILITY_INTERVAL_MILLISECONDS);
      }
    } catch (error) {
      return {
        failure: this.describeUnreadable(number, error),
        ok: false,
      };
    }
  }

  /**
   * Which of these pull requests are open with a conflict. Looks again only at
   * those GitHub has yet to work out.
   */
  public async findConflicting(
    numbers: readonly number[],
  ): Promise<ConflictingPullRequests> {
    let found = this.sortByConflict(numbers);

    for (
      let attempt = 1;
      found.unknown.length > 0 && attempt < MERGEABILITY_ATTEMPTS;
      attempt += 1
    ) {
      await setTimeout(MERGEABILITY_INTERVAL_MILLISECONDS);

      const next = this.sortByConflict(found.unknown);

      found = {
        conflicting: new Set([...found.conflicting, ...next.conflicting]),
        failures: [...found.failures, ...next.failures],
        unknown: next.unknown,
      };
    }

    return found;
  }
}
