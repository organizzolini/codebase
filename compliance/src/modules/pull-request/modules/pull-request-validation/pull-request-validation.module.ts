import { Module } from "@nestjs/common";

import { PullRequestBodyModule } from "../pull-request-body/pull-request-body.module";
import { PullRequestGithubModule } from "../pull-request-github/pull-request-github.module";
import { PullRequestLinkedIssuesModule } from "../pull-request-linked-issues/pull-request-linked-issues.module";
import { PullRequestReleaseSignificanceModule } from "../pull-request-release-significance/pull-request-release-significance.module";
import { PullRequestTitleModule } from "../pull-request-title/pull-request-title.module";

import { PullRequestLabelsAssigneesModule } from "./modules/pull-request-labels-assignees/pull-request-labels-assignees.module";
import { PullRequestValidationService } from "./pull-request-validation.service";

/** Provides the aggregated pull-request validation checks. */
@Module({
  controllers: [],
  exports: [PullRequestValidationService],
  imports: [
    PullRequestBodyModule,
    PullRequestGithubModule,
    PullRequestLabelsAssigneesModule,
    PullRequestLinkedIssuesModule,
    PullRequestReleaseSignificanceModule,
    PullRequestTitleModule,
  ],
  providers: [PullRequestValidationService],
})
export class PullRequestValidationModule {}
