import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { PullRequestBodyLinksService } from "../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestContextService } from "../pull-request/modules/pull-request-context/pull-request-context.service";
import { PullRequestReportService } from "../pull-request/pull-request-report.service";

import { IssueStatusService } from "./modules/issue-status/issue-status.service";
import { ProjectCardService } from "./modules/project-card/project-card.service";
import { PullRequestReadinessService } from "./modules/pull-request-readiness/pull-request-readiness.service";
import { PROJECT_TOKEN_VARIABLE } from "./pull-request-status.constants";

import type { WriteOutcome } from "../pull-request/pull-request.types";
import type { PullRequestReadiness } from "./modules/pull-request-readiness/pull-request-readiness.types";
import type { PullRequestStatus } from "./pull-request-status.types";

/**
 * CLI command that moves the board status with one pull request: In progress
 * while it is open, In review once it could merge. Moves the issues it closes
 * and its own project card. Without `write` it only says what it would set.
 */
@Command({
  arguments: "[number] [write]",
  description:
    "Set a pull request's project card and the issues it closes to In progress, or to In review once it is ready to merge",
  name: "pull-request-status",
})
@Injectable()
export class PullRequestStatusCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly issueStatusService: IssueStatusService,
    private readonly projectCardService: ProjectCardService,
    private readonly pullRequestBodyLinksService: PullRequestBodyLinksService,
    private readonly pullRequestContextService: PullRequestContextService,
    private readonly pullRequestReadinessService: PullRequestReadinessService,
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

  /** Sets the status on the closed issues and on the project card. */
  private write(
    { body, nodeId }: PullRequestReadiness,
    status: PullRequestStatus,
  ): WriteOutcome {
    const issues = this.issueStatusService.set(
      this.pullRequestBodyLinksService.extractClosingIssueNumbers(body),
      status,
    );
    const card = this.projectCardService.set(
      nodeId,
      status,
      process.env[PROJECT_TOKEN_VARIABLE],
    );

    return {
      failures: [...issues.failures, ...card.failures],
      lines: [...issues.lines, ...card.lines],
    };
  }

  // 🌎 Public Methods

  /** Decides the status, sets it in both places, and exits 1 if any write failed. */
  public async run(passedParameters: string[]): Promise<void> {
    const invocation = this.pullRequestContextService.resolveInvocation(
      passedParameters,
      process.env,
    );

    if (!invocation.ok) {
      this.abort(invocation.failure);
    }

    const { number, writable } = invocation.value;
    const readiness = await this.pullRequestReadinessService.evaluate(number);

    if (!readiness.ok) {
      this.abort(readiness.failure);
    }

    const { reason, status } = readiness.value;

    if (status === undefined || !writable) {
      this.pullRequestReportService.publish([
        `ℹ️ Pull request ${number}: ${status ?? "no status to set"}, since ${reason}`,
      ]);
      return;
    }

    const written = this.write(readiness.value, status);
    const report = this.pullRequestReportService.compose({
      outcomes: [],
      writeFailures: written.failures,
      writeLines: [
        `🚥 Pull request ${number} is ${status}, since ${reason}`,
        ...written.lines,
      ],
    });

    this.pullRequestReportService.publish(report.lines);

    if (report.failureCount > 0) {
      process.exit(1);
    }
  }
}
