import { Module } from "@nestjs/common";

import { PullRequestGithubModule } from "../pull-request-github/pull-request-github.module";

import { PullRequestLabelVocabularyService } from "./pull-request-label-vocabulary.service";
import { PullRequestLabelsService } from "./pull-request-labels.service";

/** Provides the pull-request label vocabulary reconciliation. */
@Module({
  controllers: [],
  exports: [PullRequestLabelsService, PullRequestLabelVocabularyService],
  imports: [PullRequestGithubModule],
  providers: [PullRequestLabelsService, PullRequestLabelVocabularyService],
})
export class PullRequestLabelsModule {}
