import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { WRITE_ARGUMENT } from "../issue/issue.constants";
import { IssueHierarchyService } from "../issue/modules/issue-hierarchy/issue-hierarchy.service";
import { PullRequestBodyLinksService } from "../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestContextService } from "../pull-request/modules/pull-request-context/pull-request-context.service";
import { PullRequestReportService } from "../pull-request/pull-request-report.service";
import { PULL_REQUEST_USAGE_LINES } from "../pull-request/pull-request.constants";

import { PullRequestMergeabilityService } from "./modules/pull-request-mergeability/pull-request-mergeability.service";
import { PullRequestSweepService } from "./modules/pull-request-sweep/pull-request-sweep.service";

import type { PullRequestStatusPlan } from "./pull-request-status.types";

/**
 * CLI command that moves the issues one pull request closes: In progress while
 * open, In review once its checks pass, Todo if closed unmerged. With `--all`
 * it catches up on every one whose events ran nothing. It only reports without
 * `write`.
 */
@Command({
  arguments: "[number] [write]",
  description:
    "Set the issues a pull request closes to In progress, to In review once every check passes, or to Todo if it closes unmerged; with --all, catch up on every pull request with a conflict",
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
    private readonly pullRequestSweepService: PullRequestSweepService,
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

  /** Decides one pull request's status, for the issues it closes. */
  private async planOne(
    passedParameters: readonly string[],
  ): Promise<PullRequestStatusPlan> {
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
      return {
        failures: [],
        lines: [
          `ℹ️ Pull request ${number}: ${status ?? "no status to set"}, since ${reason}`,
        ],
        moves: [],
      };
    }

    return {
      failures: [],
      lines: [`🚥 Pull request ${number} is ${status}, since ${reason}`],
      moves: this.pullRequestBodyLinksService
        .extractClosingIssueNumbers(body)
        .map((issue) => ({ issue, reason, status })),
    };
  }

  /** Catches up on every pull request whose events started no workflow. */
  private async planSweep(
    passedParameters: readonly string[],
  ): Promise<PullRequestStatusPlan> {
    const [mode, ...surplus] = passedParameters;

    if (surplus.length > 0 || (mode ?? WRITE_ARGUMENT) !== WRITE_ARGUMENT) {
      this.abort(
        [
          '❌ Expected only "write" after --all',
          ...PULL_REQUEST_USAGE_LINES,
        ].join("\n"),
      );
    }

    const { failures, moves } = await this.pullRequestSweepService.plan();

    return {
      failures,
      lines:
        moves.length === 0 && failures.length === 0
          ? ["✅ Every issue is in step with its pull request"]
          : moves.map(
              ({ issue, reason, status }) =>
                `🚥 Issue ${String(issue)} is due ${status}, since ${reason}`,
            ),
      moves: mode === WRITE_ARGUMENT ? moves : [],
    };
  }

  // 🌎 Public Methods

  /** Option parser for catching up on every pull request. */
  @Option({
    description: "Catch up on every pull request whose events ran nothing",
    flags: "-a, --all",
  })
  public parseAllOption(): boolean {
    return true;
  }

  /** Plans for one pull request or all, moves their issues, and exits 1 on a failure. */
  public async run(
    passedParameters: string[],
    options?: { readonly all?: boolean },
  ): Promise<void> {
    const plan = await (options?.all
      ? this.planSweep(passedParameters)
      : this.planOne(passedParameters));
    const outcomes = plan.moves.map(({ issue, status }) =>
      this.issueHierarchyService.move(String(issue), status),
    );
    const report = this.pullRequestReportService.compose({
      outcomes: [],
      writeFailures: [
        ...plan.failures,
        ...outcomes.flatMap((outcome) => outcome.failures),
      ],
      writeLines: [
        ...plan.lines,
        ...outcomes.flatMap((outcome) => outcome.lines),
      ],
    });

    this.pullRequestReportService.publish(report.lines);

    if (report.failureCount > 0) {
      process.exit(1);
    }
  }
}
