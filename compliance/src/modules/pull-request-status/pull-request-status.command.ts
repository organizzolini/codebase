import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { IssueHierarchyService } from "../issue/modules/issue-hierarchy/issue-hierarchy.service";
import { PullRequestBodyLinksService } from "../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestContextService } from "../pull-request/modules/pull-request-context/pull-request-context.service";
import { PullRequestReportService } from "../pull-request/pull-request-report.service";

import { PullRequestMergeabilityService } from "./modules/pull-request-mergeability/pull-request-mergeability.service";

/**
 * CLI command that moves the issues one pull request closes: In progress while
 * it is open, In review once its checks pass, Todo if it closes unmerged.
 * Without `write` it only says what it would set.
 */
@Command({
  arguments: "[number] [write]",
  description:
    "Set the issues a pull request closes to In progress, to In review once every check passes, or to Todo if it closes unmerged",
  name: "pull-request-status",
})
@Injectable()
export class PullRequestStatusCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly issueHierarchyService: IssueHierarchyService,
    private readonly pullRequestBodyLinksService: PullRequestBodyLinksService,
    private readonly pullRequestContextService: PullRequestContextService,
    private readonly pullRequestMergeabilityService: PullRequestMergeabilityService,
    private readonly pullRequestReportService: PullRequestReportService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(PullRequestStatusCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Reports one line that ended the run before any write. */
  private abort(failure: string): never {
    this.pullRequestReportService.publish([failure]);

    return process.exit(1);
  }

  // 🌎 Public Methods

  /** Decides the status, sets it on the closed issues, and exits 1 if any write failed. */
  public async run(passedParameters: string[]): Promise<void> {
    const invocation = this.pullRequestContextService.resolveInvocation(
      passedParameters,
      process.env,
    );

    if (!invocation.ok) {
      this.abort(invocation.failure);
    }

    const { number, writable } = invocation.value;
    // As a number, so no text from outside reaches a command line.
    const mergeability = await this.pullRequestMergeabilityService.evaluate(
      Number(number),
    );

    if (!mergeability.ok) {
      this.abort(mergeability.failure);
    }

    const { body, reason, status } = mergeability.value;

    if (status === undefined || !writable) {
      this.pullRequestReportService.publish([
        `ℹ️ Pull request ${number}: ${status ?? "no status to set"}, since ${reason}`,
      ]);
      return;
    }

    const outcomes = this.pullRequestBodyLinksService
      .extractClosingIssueNumbers(body)
      .map((issue) => this.issueHierarchyService.move(String(issue), status));
    const report = this.pullRequestReportService.compose({
      outcomes: [],
      writeFailures: outcomes.flatMap((outcome) => outcome.failures),
      writeLines: [
        `🚥 Pull request ${number} is ${status}, since ${reason}`,
        ...outcomes.flatMap((outcome) => outcome.lines),
      ],
    });

    this.pullRequestReportService.publish(report.lines);

    if (report.failureCount > 0) {
      process.exit(1);
    }
  }
}
