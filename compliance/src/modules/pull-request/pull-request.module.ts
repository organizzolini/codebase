import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { PullRequestBodyModule } from "./modules/pull-request-body/pull-request-body.module";
import { PullRequestContextModule } from "./modules/pull-request-context/pull-request-context.module";
import { PullRequestGithubModule } from "./modules/pull-request-github/pull-request-github.module";
import { PullRequestLabelsModule } from "./modules/pull-request-labels/pull-request-labels.module";
import { PullRequestLinkedIssuesModule } from "./modules/pull-request-linked-issues/pull-request-linked-issues.module";
import { PullRequestReleaseSignificanceModule } from "./modules/pull-request-release-significance/pull-request-release-significance.module";
import { PullRequestTitleModule } from "./modules/pull-request-title/pull-request-title.module";
import { PullRequestReportService } from "./pull-request-report.service";
import { PullRequestValidationService } from "./pull-request-validation.service";
import { PullRequestCommand } from "./pull-request.command";

/** Provides the pull-request compliance command and the services behind it. */
@Module({
  controllers: [],
  exports: [PullRequestCommand, PullRequestGithubModule],
  imports: [
    LoggerModule,
    PullRequestBodyModule,
    PullRequestContextModule,
    PullRequestGithubModule,
    PullRequestLabelsModule,
    PullRequestLinkedIssuesModule,
    PullRequestReleaseSignificanceModule,
    PullRequestTitleModule,
  ],
  providers: [
    PullRequestCommand,
    PullRequestReportService,
    PullRequestValidationService,
  ],
})
export class PullRequestModule {}
