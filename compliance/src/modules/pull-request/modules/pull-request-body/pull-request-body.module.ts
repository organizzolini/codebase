import { Module } from "@nestjs/common";

import { PullRequestBodyLinksService } from "./pull-request-body-links.service";
import { PullRequestBodyService } from "./pull-request-body.service";

/** Provides the pull-request body check and its link parsing. */
@Module({
  controllers: [],
  exports: [PullRequestBodyService, PullRequestBodyLinksService],
  imports: [],
  providers: [PullRequestBodyService, PullRequestBodyLinksService],
})
export class PullRequestBodyModule {}
