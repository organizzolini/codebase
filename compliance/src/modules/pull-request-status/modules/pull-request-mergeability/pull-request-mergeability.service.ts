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

  /** Judges one snapshot, reading the checks only when they decide it. */
  private judge(
    snapshot: PullRequestSnapshot,
    conflictsOnly: boolean,
  ): MergeabilityVerdict {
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

    if (snapshot.draft && !conflictsOnly) {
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

    if (conflictsOnly) {
      return { reason: "nothing conflicts", settled: true, status: undefined };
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

  /** What `gh` printed, or throws why it failed. */
  private unwrap(result: GithubCliResult): string {
    if (!result.succeeded) {
      throw new Error(this.pullRequestGithubService.describeFailure(result));
    }

    return result.standardOutput;
  }

  // 🌎 Public Methods

  /**
   * The status one pull request has earned, looking again while it settles.
   * With `conflictsOnly`, a workflow is left to judge its checks.
   */
  public async evaluate(
    number: number,
    { conflictsOnly = false }: { readonly conflictsOnly?: boolean } = {},
  ): Promise<PullRequestResult<PullRequestMergeability>> {
    try {
      for (let attempt = 1; ; attempt += 1) {
        const snapshot = pullRequestMergeabilitySchema.parse(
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
        const { reason, settled, status } = this.judge(snapshot, conflictsOnly);

        if (settled || attempt === MERGEABILITY_ATTEMPTS) {
          return {
            ok: true,
            value: {
              body: snapshot.body,
              closedAt: snapshot.closedAt,
              reason,
              status,
            },
          };
        }

        await setTimeout(MERGEABILITY_INTERVAL_MILLISECONDS);
      }
    } catch (error) {
      return {
        failure: `❌ Unable to evaluate pull request ${String(number)}: ${this.executionService.describeError(error)}`,
        ok: false,
      };
    }
  }
}
