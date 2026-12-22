import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { PullRequestContextModule } from "./modules/pull-request-context/pull-request-context.module";
import { PullRequestGithubModule } from "./modules/pull-request-github/pull-request-github.module";
import { PullRequestLabelsModule } from "./modules/pull-request-labels/pull-request-labels.module";
import { PullRequestLinkedIssuesModule } from "./modules/pull-request-linked-issues/pull-request-linked-issues.module";
import { PullRequestValidationModule } from "./modules/pull-request-validation/pull-request-validation.module";
import { PullRequestReportService } from "./pull-request-report.service";
import { PullRequestCommand } from "./pull-request.command";

/** Provides the pull-request compliance command and the services behind it. */
@Module({
  controllers: [],
  exports: [
    PullRequestCommand,
    PullRequestGithubModule,
    PullRequestReportService,
  ],
  imports: [
    LoggerModule,
    PullRequestContextModule,
    PullRequestGithubModule,
    PullRequestLabelsModule,
    PullRequestLinkedIssuesModule,
    PullRequestValidationModule,
  ],
  providers: [PullRequestCommand, PullRequestReportService],
})
export class PullRequestModule {}
