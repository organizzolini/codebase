import { Injectable } from "@nestjs/common";

import {
  DESCENDANT_STATUSES,
  ISSUE_NODE_QUERY,
  issueNodeSchema,
} from "../../../issue/modules/issue-hierarchy/issue-hierarchy.constants";
import { PullRequestBodyLinksService } from "../../../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";
import { TODO_STATUS } from "../../pull-request-status.constants";

import {
  CLOSED_AGE_LIMIT_MILLISECONDS,
  CLOSED_PULL_REQUESTS_ARGUMENTS,
  OPEN_PULL_REQUESTS_ARGUMENTS,
  STATUS_CHANGES_QUERY,
  statusChangeSchema,
  sweptPullRequestSchema,
} from "./pull-request-sweep.constants";

import type { PullRequestResult } from "../../../pull-request/pull-request.types";
import type { LeftBehindIssues } from "./pull-request-sweep.types";
import type { z } from "zod";

/**
 * Finds the pull requests whose events may have started no workflow, as GitHub
 * starts none on one with a conflict, and the issues their closing left behind.
 */
@Injectable()
export class PullRequestSweepService {
  // 🏗 Dependency Injection

  constructor(
    private readonly pullRequestBodyLinksService: PullRequestBodyLinksService,
    private readonly pullRequestGithubService: PullRequestGithubService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Whether nothing has moved a started issue since its pull request closed. A
   * later change means that was handled, or the work resumed.
   */
  private isLeftBehind(issue: number, closedAt: number): boolean {
    const endpoint = `repos/{owner}/{repo}/issues/${String(issue)}`;
    const [current] = this.read(
      [endpoint, "--jq", ISSUE_NODE_QUERY],
      issueNodeSchema,
    );

    if (!DESCENDANT_STATUSES.get(TODO_STATUS)?.has(current?.status ?? null)) {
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

    return (
      changes.every(({ changedAt }) => Date.parse(changedAt) < closedAt) &&
      !this.read(OPEN_PULL_REQUESTS_ARGUMENTS, sweptPullRequestSchema).some(
        (entry) =>
          this.pullRequestBodyLinksService
            .extractClosingIssueNumbers(entry.body)
            .includes(issue),
      )
    );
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

  // 🌎 Public Methods

  /** The issues a closed pull request started that nothing has moved since. */
  public findLeftBehind(
    issues: readonly number[],
    closedAt: string,
  ): LeftBehindIssues {
    const failures: string[] = [];
    const found: number[] = [];

    for (const issue of issues) {
      try {
        if (this.isLeftBehind(issue, Date.parse(closedAt))) {
          found.push(issue);
        }
      } catch (error) {
        failures.push(
          `❌ Unable to check issue ${String(issue)}: ${String(error)}`,
        );
      }
    }

    return { failures, issues: found };
  }

  /** Every open pull request, and those lately closed without merging. */
  public listCandidates(): PullRequestResult<readonly number[]> {
    const oldest = Date.now() - CLOSED_AGE_LIMIT_MILLISECONDS;

    try {
      const closed = this.read(
        CLOSED_PULL_REQUESTS_ARGUMENTS,
        sweptPullRequestSchema,
      ).filter(
        (entry) => !entry.merged && Date.parse(entry.closedAt ?? "") >= oldest,
      );
      const open = this.read(
        OPEN_PULL_REQUESTS_ARGUMENTS,
        sweptPullRequestSchema,
      );

      return {
        ok: true,
        // One reopened between the two reads is in both.
        value: [...new Set([...open, ...closed].map((entry) => entry.number))],
      };
    } catch (error) {
      return {
        failure: `❌ Unable to list pull requests: ${String(error)}`,
        ok: false,
      };
    }
  }
}
