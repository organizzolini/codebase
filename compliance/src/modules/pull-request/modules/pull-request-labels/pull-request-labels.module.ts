import { Module } from "@nestjs/common";

import { GithubCliModule } from "../../../github-cli/github-cli.module";

import { PullRequestLabelVocabularyService } from "./pull-request-label-vocabulary.service";
import { PullRequestLabelsService } from "./pull-request-labels.service";

/** Provides the pull-request label vocabulary reconciliation. */
@Module({
  controllers: [],
  exports: [PullRequestLabelsService, PullRequestLabelVocabularyService],
  imports: [GithubCliModule],
  providers: [PullRequestLabelsService, PullRequestLabelVocabularyService],
})
export class PullRequestLabelsModule {}
