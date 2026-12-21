import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { PullRequestGithubService } from "./pull-request-github.service";

/** Provides the GitHub CLI access that pull-request compliance reads through. */
@Module({
  controllers: [],
  exports: [PullRequestGithubService],
  imports: [ProcessesModule],
  providers: [PullRequestGithubService],
})
export class PullRequestGithubModule {}
