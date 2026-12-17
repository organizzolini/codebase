import { Module } from "@nestjs/common";

import { IssueGithubModule } from "../issue-github/issue-github.module";

import { IssueLabelingService } from "./issue-labeling.service";
import { IssueLabelsService } from "./issue-labels.service";

/** Provides issue label checks and labeling. */
@Module({
  controllers: [],
  exports: [IssueLabelsService, IssueLabelingService],
  imports: [IssueGithubModule],
  providers: [IssueLabelsService, IssueLabelingService],
})
export class IssueLabelsModule {}
