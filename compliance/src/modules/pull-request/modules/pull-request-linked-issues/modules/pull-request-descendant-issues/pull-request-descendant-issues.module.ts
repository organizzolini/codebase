import { Module } from "@nestjs/common";

import { PullRequestGithubModule } from "../../../pull-request-github/pull-request-github.module";

import { PullRequestDescendantIssuesService } from "./pull-request-descendant-issues.service";

/** Provides open descendant issue discovery for pull-request linking. */
@Module({
  controllers: [],
  exports: [PullRequestDescendantIssuesService],
  imports: [PullRequestGithubModule],
  providers: [PullRequestDescendantIssuesService],
})
export class PullRequestDescendantIssuesModule {}
