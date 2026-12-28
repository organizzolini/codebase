import { Module } from "@nestjs/common";

import { GithubCliModule } from "../../../../../github-cli/github-cli.module";

import { PullRequestDescendantIssuesService } from "./pull-request-descendant-issues.service";

/** Provides open descendant issue discovery for pull-request linking. */
@Module({
  controllers: [],
  exports: [PullRequestDescendantIssuesService],
  imports: [GithubCliModule],
  providers: [PullRequestDescendantIssuesService],
})
export class PullRequestDescendantIssuesModule {}
