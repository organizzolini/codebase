import { Module } from "@nestjs/common";

import { PullRequestGithubModule } from "../pull-request-github/pull-request-github.module";

import { PullRequestLabelVocabularyService } from "./pull-request-label-vocabulary.service";
import { PullRequestLabelsAssigneesService } from "./pull-request-labels-assignees.service";
import { PullRequestLabelsService } from "./pull-request-labels.service";

/** Provides the pull-request label and assignee checks. */
@Module({
  controllers: [],
  exports: [
    PullRequestLabelsService,
    PullRequestLabelVocabularyService,
    PullRequestLabelsAssigneesService,
  ],
  imports: [PullRequestGithubModule],
  providers: [
    PullRequestLabelsService,
    PullRequestLabelVocabularyService,
    PullRequestLabelsAssigneesService,
  ],
})
export class PullRequestLabelsModule {}
