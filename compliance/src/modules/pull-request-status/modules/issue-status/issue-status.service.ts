import { Injectable } from "@nestjs/common";

import { PullRequestGithubService } from "../../../pull-request/modules/pull-request-github/pull-request-github.service";

import {
  ISSUE_STATUS_QUERY,
  issueStatusSchema,
} from "./issue-status.constants";

import type { WriteOutcome } from "../../../pull-request/pull-request.types";
import type { PullRequestStatus } from "../../pull-request-status.types";

/** Gives the open issues a pull request closes the status it has earned. */
@Injectable()
export class IssueStatusService {
  // 🏗 Dependency Injection

  constructor(
    private readonly pullRequestGithubService: PullRequestGithubService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sets one issue's status, unless it is closed or already has it. */
  private setOne(issueNumber: number, status: PullRequestStatus): WriteOutcome {
    const endpoint = `repos/{owner}/{repo}/issues/${String(issueNumber)}`;
    const read = this.pullRequestGithubService.run([
      "api",
      endpoint,
      "--jq",
      ISSUE_STATUS_QUERY,
    ]);

    if (!read.succeeded) {
      return {
        failures: [
          `❌ Unable to read issue ${String(issueNumber)}: ${this.pullRequestGithubService.describeFailure(read)}`,
        ],
        lines: [],
      };
    }

    const issue = issueStatusSchema.parse(JSON.parse(read.standardOutput));

    // shortcut: an issue closed between this read and the write is reopened,
    // since REST has no conditional write; revisit if it gains one.
    if (
      issue.pullRequest ||
      issue.state !== "open" ||
      issue.status === status
    ) {
      return { failures: [], lines: [] };
    }

    const write = this.pullRequestGithubService.run([
      "api",
      "--method",
      "PATCH",
      endpoint,
      "--silent",
      "--raw-field",
      `status=${status}`,
    ]);

    return write.succeeded
      ? {
          failures: [],
          lines: [`✅ Moved issue ${String(issueNumber)} to ${status}`],
        }
      : {
          failures: [
            `❌ Unable to move issue ${String(issueNumber)}: ${this.pullRequestGithubService.describeFailure(write)}`,
          ],
          lines: [],
        };
  }

  // 🌎 Public Methods

  /** Sets every issue that needs it, going on past one that fails. */
  public set(
    issueNumbers: readonly number[],
    status: PullRequestStatus,
  ): WriteOutcome {
    const outcomes = issueNumbers.map((number) => this.setOne(number, status));

    return {
      failures: outcomes.flatMap((outcome) => outcome.failures),
      lines: outcomes.flatMap((outcome) => outcome.lines),
    };
  }
}
