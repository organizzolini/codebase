import { Module } from "@nestjs/common";

import { IssueGithubModule } from "../issue-github/issue-github.module";

import { IssueAssigningService } from "./issue-assigning.service";

/** Provides issue assignment. */
@Module({
  controllers: [],
  exports: [IssueAssigningService],
  imports: [IssueGithubModule],
  providers: [IssueAssigningService],
})
export class IssueAssigningModule {}
