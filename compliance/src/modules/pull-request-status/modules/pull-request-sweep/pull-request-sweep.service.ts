import { Injectable } from "@nestjs/common";

import { PullRequestBodyLinksService } from "../../../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";
import {
  IN_PROGRESS_STATUS,
  TODO_STATUS,
} from "../../pull-request-status.constants";
import { PullRequestMergeabilityService } from "../pull-request-mergeability/pull-request-mergeability.service";

import {
  CLOSED_AGE_LIMIT_MILLISECONDS,
  CLOSED_PULL_REQUESTS_ARGUMENTS,
  ISSUE_STATUS_QUERY,
  issueStatusSchema,
  OPEN_PULL_REQUESTS_ARGUMENTS,
  STARTED_STATUSES,
  STATUS_CHANGES_QUERY,
  statusChangeSchema,
  sweptPullRequestSchema,
} from "./pull-request-sweep.constants";

import type { IssueMove } from "../../pull-request-status.types";
import type { ConflictingPullRequests } from "../pull-request-mergeability/pull-request-mergeability.types";
import type {
  PullRequestClosing,
  SweepPlan,
  SweptPullRequest,
} from "./pull-request-sweep.types";
import type { z } from "zod";

/**
 * Finds the issues to move for pull requests whose events started no workflow,
 * as GitHub starts none on a pull request with a conflict.
 *
 * Reads live state, so a second run finds nothing new to do.
 */
@Injectable()
export class PullRequestSweepService {
  // 🏗 Dependency Injection

  constructor(
    private readonly pullRequestBodyLinksService: PullRequestBodyLinksService,
    private readonly pullRequestGithubService: PullRequestGithubService,
    private readonly pullRequestMergeabilityService: PullRequestMergeabilityService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The latest unmerged closing for each issue no open pull request closes. */
  private findClosings(
    closed: readonly SweptPullRequest[],
    open: readonly SweptPullRequest[],
  ): PullRequestClosing[] {
    const held = new Set(open.flatMap((entry) => this.linkedIssues(entry)));
    const oldest = Date.now() - CLOSED_AGE_LIMIT_MILLISECONDS;
    const closings = closed
      .filter((entry) => !entry.merged)
      .flatMap((entry) =>
        this.linkedIssues(entry).map((issue) => ({
          closedAt: Date.parse(entry.closedAt ?? ""),
          issue,
          pullRequest: entry.number,
        })),
      )
      .filter(({ closedAt, issue }) => closedAt >= oldest && !held.has(issue))
      .toSorted((first, second) => first.closedAt - second.closedAt);

    // A later closing replaces an earlier one of the same issue.
    return [
      ...new Map(closings.map((closing) => [closing.issue, closing])).values(),
    ];
  }

  /**
   * Whether nothing has moved a started issue since its pull request closed. A
   * later change means that was handled, or the work resumed.
   */
  private isLeftBehind({ closedAt, issue }: PullRequestClosing): boolean {
    const endpoint = `repos/{owner}/{repo}/issues/${String(issue)}`;
    const [current] = this.read(
      [endpoint, "--jq", ISSUE_STATUS_QUERY],
      issueStatusSchema,
    );

    if (!STARTED_STATUSES.has(current?.status ?? null)) {
      return false;
    }

    const changes = this.read(
      [
        "--paginate",
        `${endpoint}/timeline?per_page=100`,
        "--jq",
        STATUS_CHANGES_QUERY,
      ],
      statusChangeSchema,
    );

    // A started issue has changed status, so none means they are hidden.
    if (changes.length === 0) {
      throw new Error("GitHub lists no change of its status");
    }

    return changes.every(({ changedAt }) => Date.parse(changedAt) < closedAt);
  }

  /** The issues one pull request closes. */
  private linkedIssues(pullRequest: SweptPullRequest): number[] {
    return this.pullRequestBodyLinksService.extractClosingIssueNumbers(
      pullRequest.body,
    );
  }

  /** Returns the issues left behind by a closed pull request to Todo. */
  private planReturns(closings: readonly PullRequestClosing[]): SweepPlan {
    const failures: string[] = [];
    const moves: IssueMove[] = [];

    for (const closing of closings) {
      const { issue, pullRequest } = closing;

      try {
        if (this.isLeftBehind(closing)) {
          moves.push({
            issue,
            reason: `pull request ${String(pullRequest)} closed without merging`,
            status: TODO_STATUS,
          });
        }
      } catch (error) {
        failures.push(
          `❌ Unable to check issue ${String(issue)}: ${String(error)}`,
        );
      }
    }

    return { failures, moves };
  }

  /** Reads JSON documents, one per line, or throws why it could not. */
  private read<Schema extends z.ZodType>(
    endpointArguments: readonly string[],
    schema: Schema,
  ): z.infer<Schema>[] {
    const result = this.pullRequestGithubService.run([
      "api",
      ...endpointArguments,
    ]);

    if (!result.succeeded) {
      throw new Error(this.pullRequestGithubService.describeFailure(result));
    }

    return result.standardOutput
      .split("\n")
      .filter(Boolean)
      .map((line) => schema.parse(JSON.parse(line)));
  }

  /** Reads one listing, less the forks: their authors may not move issues. */
  private readPullRequests(
    listingArguments: readonly string[],
  ): SweptPullRequest[] {
    return this.read(listingArguments, sweptPullRequestSchema).filter(
      (entry) => entry.internal,
    );
  }

  // 🌎 Public Methods

  /**
   * Plans In progress for the issues of open pull requests with a conflict,
   * and Todo for those left behind by one that closed.
   */
  public async plan(): Promise<SweepPlan> {
    let closed: SweptPullRequest[];
    let conflicts: ConflictingPullRequests;
    let open: SweptPullRequest[];

    try {
      const waiting = this.readPullRequests(OPEN_PULL_REQUESTS_ARGUMENTS);

      conflicts = await this.pullRequestMergeabilityService.findConflicting(
        waiting.map((entry) => entry.number),
      );
      // Read after that wait, which can outlast a listing. Closed comes first,
      // so one reopened in between counts as open.
      closed = this.readPullRequests(CLOSED_PULL_REQUESTS_ARGUMENTS);
      open = this.readPullRequests(OPEN_PULL_REQUESTS_ARGUMENTS);
    } catch (error) {
      return {
        failures: [`❌ Unable to list pull requests: ${String(error)}`],
        moves: [],
      };
    }

    const starts = open
      .filter((entry) => conflicts.conflicting.has(entry.number))
      .flatMap((entry) =>
        this.linkedIssues(entry).map((issue): IssueMove => ({
          issue,
          reason: `pull request ${String(entry.number)} has a conflict`,
          status: IN_PROGRESS_STATUS,
        })),
      );
    const returns = this.planReturns(this.findClosings(closed, open));

    return {
      failures: [...conflicts.failures, ...returns.failures],
      moves: [...starts, ...returns.moves],
    };
  }
}
