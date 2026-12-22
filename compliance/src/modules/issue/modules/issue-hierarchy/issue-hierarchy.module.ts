import { Module } from "@nestjs/common";

import { IssueGithubModule } from "../issue-github/issue-github.module";

import { IssueHierarchyService } from "./issue-hierarchy.service";

/** Provides the repair that keeps parent and child issues in step. */
@Module({
  controllers: [],
  exports: [IssueHierarchyService],
  imports: [IssueGithubModule],
  providers: [IssueHierarchyService],
})
export class IssueHierarchyModule {}
