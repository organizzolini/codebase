import { Module } from "@nestjs/common";

import { PullRequestGithubModule } from "../../../pull-request/modules/pull-request-github/pull-request-github.module";

import { IssueStatusService } from "./issue-status.service";

/** Owns the status of the issues a pull request closes. */
@Module({
  controllers: [],
  exports: [IssueStatusService],
  imports: [PullRequestGithubModule],
  providers: [IssueStatusService],
})
export class IssueStatusModule {}
