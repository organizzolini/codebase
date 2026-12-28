import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { IssueHierarchyService } from "../issue/modules/issue-hierarchy/issue-hierarchy.service";
import { StepSummaryService } from "../issue/modules/step-summary/step-summary.service";
import { PullRequestBodyLinksService } from "../pull-request/modules/pull-request-body/pull-request-body-links.service";
import { PullRequestContextService } from "../pull-request/modules/pull-request-context/pull-request-context.service";
import { PullRequestReportService } from "../pull-request/pull-request-report.service";
import { USAGE_LINES } from "../pull-request/pull-request.constants";

import { PullRequestMergeabilityService } from "./modules/pull-request-mergeability/pull-request-mergeability.service";
import { PullRequestSweepService } from "./modules/pull-request-sweep/pull-request-sweep.service";
import { TODO_STATUS } from "./pull-request-status.constants";

import type { PullRequestResult } from "../pull-request/pull-request.types";
import type {
  PullRequestStatusPlan,
  PullRequestStatusTargets,
} from "./pull-request-status.types";

/**
 * CLI command that moves the issues one pull request closes: In progress while
 * it is open, In review once its checks pass, Todo if it closes unmerged. With
 * `--all` it catches up on conflicts. Without `write` it only reports.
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
    private readonly stepSummaryService: StepSummaryService,
  ) {
    super();
    this.logger.setContext(PullRequestStatusCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Decides one pull request's status, and which of its issues to give it. */
  private async plan(
    number: number,
    sweeping: boolean,
  ): Promise<PullRequestStatusPlan> {
    const mergeability = await this.pullRequestMergeabilityService.evaluate(
      number,
      { conflictsOnly: sweeping },
    );

    if (!mergeability.ok) {
      return {
        failures: [mergeability.failure],
        issues: [],
        lines: [],
        status: undefined,
      };
    }

    const { body, closedAt, reason, status } = mergeability.value;
    const linked =
      this.pullRequestBodyLinksService.extractClosingIssueNumbers(body);
    // A sweep sees a closing again each time, so it moves only what is left.
    const { failures, issues } =
      sweeping && status === TODO_STATUS && closedAt !== null
        ? this.pullRequestSweepService.findLeftBehind(linked, closedAt)
        : { failures: [], issues: linked };

    return {
      failures,
      issues,
      lines:
        sweeping && (status === undefined || issues.length === 0)
          ? []
          : [
              `🚥 Pull request ${String(number)}: ${status ?? "no status to set"}, since ${reason}`,
            ],
      status,
    };
  }

  /** The one pull request the arguments or the event name. */
  private resolveOne(
    passedParameters: readonly string[],
  ): PullRequestResult<PullRequestStatusTargets> {
    const invocation = this.pullRequestContextService.resolveInvocation(
      passedParameters,
      process.env,
    );

    if (!invocation.ok) {
      return invocation;
    }

    const { number, writable } = invocation.value;

    // As a number, so no text from outside reaches a command line.
    return { ok: true, value: { numbers: [Number(number)], writable } };
  }

  /** Every pull request whose events may have run nothing. */
  private resolveSweep(
    passedParameters: readonly string[],
  ): PullRequestResult<PullRequestStatusTargets> {
    const writable = passedParameters[0] === "write";

    if (passedParameters.length > Number(writable)) {
      return {
        failure: `❌ Expected only "write" after --all\n${USAGE_LINES.join("\n")}`,
        ok: false,
      };
    }

    const candidates = this.pullRequestSweepService.listCandidates();

    return candidates.ok
      ? {
          ok: true,
          value: { numbers: candidates.value, writable },
        }
      : candidates;
  }

  // 🌎 Public Methods

  /** Option parser for catching up on every pull request. */
  @Option({
    description: "Catch up on every pull request with a conflict",
    flags: "-a, --all",
  })
  public parseAllOption(): boolean {
    return true;
  }

  /** Decides each status, sets it on the closed issues, and exits 1 on any failure. */
  public async run(
    passedParameters: string[],
    options?: { readonly all?: boolean },
  ): Promise<void> {
    const sweeping = options?.all ?? false;
    const targets = sweeping
      ? this.resolveSweep(passedParameters)
      : this.resolveOne(passedParameters);

    if (!targets.ok) {
      this.stepSummaryService.publish([targets.failure]);

      process.exit(1);
    }

    const { numbers, writable } = targets.value;
    const writeFailures: string[] = [];
    const writeLines: string[] = [];

    // Side by side, so one still settling neither delays nor outdates the rest.
    await Promise.all(
      numbers.map(async (number) => {
        const plan = await this.plan(number, sweeping);

        writeFailures.push(...plan.failures);
        writeLines.push(...plan.lines);

        if (plan.status === undefined || !writable) {
          return;
        }

        for (const issue of plan.issues) {
          const moved = this.issueHierarchyService.move(
            String(issue),
            plan.status,
          );

          writeFailures.push(...moved.failures);
          writeLines.push(...moved.lines);
        }
      }),
    );

    const report = this.pullRequestReportService.compose({
      outcomes: [],
      writeFailures,
      writeLines:
        writeFailures.length === 0 && writeLines.length === 0
          ? ["✅ Every issue is in step with its pull request"]
          : writeLines,
    });

    this.stepSummaryService.publish(report.lines);

    if (report.failureCount > 0) {
      process.exit(1);
    }
  }
}
