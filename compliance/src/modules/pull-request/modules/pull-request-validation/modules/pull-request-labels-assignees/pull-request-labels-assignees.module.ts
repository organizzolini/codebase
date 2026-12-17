import { Module } from "@nestjs/common";

import { PullRequestLabelsAssigneesService } from "./pull-request-labels-assignees.service";

/** Provides the pull-request label and assignee metadata check. */
@Module({
  controllers: [],
  exports: [PullRequestLabelsAssigneesService],
  imports: [],
  providers: [PullRequestLabelsAssigneesService],
})
export class PullRequestLabelsAssigneesModule {}
