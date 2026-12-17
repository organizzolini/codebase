import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { IssueGithubService } from "./issue-github.service";

/** Provides the GitHub CLI access that issue compliance reads through. */
@Module({
  controllers: [],
  exports: [IssueGithubService],
  imports: [ProcessesModule],
  providers: [IssueGithubService],
})
export class IssueGithubModule {}
