import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { GithubCliModule } from "../github-cli/github-cli.module";
import { StepSummaryModule } from "../issue/modules/step-summary/step-summary.module";

import { PullRequestContextModule } from "./modules/pull-request-context/pull-request-context.module";
import { PullRequestLabelsModule } from "./modules/pull-request-labels/pull-request-labels.module";
import { PullRequestLinkedIssuesModule } from "./modules/pull-request-linked-issues/pull-request-linked-issues.module";
import { PullRequestValidationModule } from "./modules/pull-request-validation/pull-request-validation.module";
import { PullRequestReportService } from "./pull-request-report.service";
import { PullRequestCommand } from "./pull-request.command";

/** Provides the pull-request compliance command and the services behind it. */
@Module({
  controllers: [],
  exports: [PullRequestCommand, GithubCliModule, PullRequestReportService],
  imports: [
    LoggerModule,
    PullRequestContextModule,
    GithubCliModule,
    PullRequestLabelsModule,
    PullRequestLinkedIssuesModule,
    PullRequestValidationModule,
    StepSummaryModule,
  ],
  providers: [PullRequestCommand, PullRequestReportService],
})
export class PullRequestModule {}
