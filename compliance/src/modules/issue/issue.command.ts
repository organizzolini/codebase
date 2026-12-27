import { setTimeout } from "node:timers/promises";

import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { IssueReportService } from "./issue-report.service";
import { ISSUE_AUDIT_RETRY_DELAY_MS } from "./issue.constants";
import { IssueAssigningService } from "./modules/issue-assigning/issue-assigning.service";
import { IssueAuditService } from "./modules/issue-audit/issue-audit.service";
import { IssuePlanService } from "./modules/issue-audit/issue-plan.service";
import { IssueHierarchyService } from "./modules/issue-hierarchy/issue-hierarchy.service";
import { IssueLabelingService } from "./modules/issue-labels/issue-labeling.service";
import { StepSummaryService } from "./modules/step-summary/step-summary.service";

import type { IssueOutcome, IssuePlan } from "./issue.types";

/**
 * CLI command that labels, assigns, repairs, and audits issues.
 *
 * A new issue gets its form's labels and an owner. One issue, or every open one
 * with `--all`, is repaired, then audited. Writes happen on workflow events, or
 * locally with `write`. Exits 1 if anything failed.
 */
@Command({
  arguments: "[number] [write]",
  description:
    "Label, assign, repair, and audit one issue or, with --all, every open issue",
  name: "issue",
})
@Injectable()
export class IssueCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly issueAssigningService: IssueAssigningService,
    private readonly issueAuditService: IssueAuditService,
    private readonly issueHierarchyService: IssueHierarchyService,
    private readonly issueLabelingService: IssueLabelingService,
    private readonly issuePlanService: IssuePlanService,
    private readonly issueReportService: IssueReportService,
    private readonly logger: LoggerService,
    private readonly stepSummaryService: StepSummaryService,
  ) {
    super();
    this.logger.setContext(IssueCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Audits one issue; a new one is re-audited once, for its late labels. */
  private async auditOne(
    issueNumber: string,
    newlyOpened: boolean,
  ): Promise<IssueOutcome> {
    const outcome = this.issueAuditService.auditOne(issueNumber);

    if (!newlyOpened || outcome.failures.length === 0) {
      return outcome;
    }

    await setTimeout(ISSUE_AUDIT_RETRY_DELAY_MS);

    return this.issueAuditService.auditOne(issueNumber);
  }

  /** Labels, assigns, and repairs the one issue, when writing is allowed. */
  private prepare(plan: IssuePlan): IssueOutcome[] {
    const outcomes: IssueOutcome[] = [];

    if (plan.number === undefined || !plan.writable) {
      return outcomes;
    }

    if (plan.newlyOpened) {
      outcomes.push({
        failures: [],
        lines: this.issueLabelingService.label({
          body: plan.body,
          existingLabelNames: plan.labelNames,
          issueNumber: plan.number,
        }),
      });
    }

    if (plan.needsAssignee) {
      outcomes.push(this.issueAssigningService.assign(plan.number));
    }

    if (plan.repairsHierarchy) {
      outcomes.push(this.issueHierarchyService.repairOne(plan.number));
    }

    return outcomes;
  }

  // 🌎 Public Methods

  /** Option parser for acting on every open issue. */
  @Option({
    description: "Assign, repair, and audit every open issue",
    flags: "-a, --all",
  })
  public parseAllOption(): boolean {
    return true;
  }

  /** Runs every phase the plan calls for and exits 1 on any failure. */
  public async run(
    passedParameters: string[],
    options?: { readonly all?: boolean },
  ): Promise<void> {
    const resolution = this.issuePlanService.resolve(
      passedParameters,
      options,
      process.env,
    );
    const plan = resolution.ok ? resolution.plan : undefined;
    const outcomes: IssueOutcome[] = resolution.ok
      ? this.prepare(resolution.plan)
      : [{ failures: [resolution.failure], lines: [resolution.failure] }];

    if (plan?.number !== undefined && !plan.hierarchyOnly) {
      outcomes.push(await this.auditOne(plan.number, plan.newlyOpened));
    }

    if (plan?.allIssues && plan.writable) {
      outcomes.push(
        this.issueHierarchyService.repairAll(),
        this.issueAssigningService.assignAll(),
      );
    }

    if (plan?.allIssues) {
      outcomes.push(this.issueAuditService.auditAll());
    }

    const report = this.issueReportService.compose(outcomes);

    this.stepSummaryService.publish(report.lines);

    if (report.failureCount > 0) {
      process.exit(1);
    }
  }
}
