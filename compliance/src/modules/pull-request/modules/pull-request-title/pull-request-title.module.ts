import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { PullRequestTitleService } from "./pull-request-title.service";

/** Provides the pull-request title check. */
@Module({
  controllers: [],
  exports: [PullRequestTitleService],
  imports: [ProcessesModule],
  providers: [PullRequestTitleService],
})
export class PullRequestTitleModule {}
