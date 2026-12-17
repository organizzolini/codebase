import { Module } from "@nestjs/common";

import { PullRequestReleaseSignificanceService } from "./pull-request-release-significance.service";

/** Provides the release-significance check. */
@Module({
  controllers: [],
  exports: [PullRequestReleaseSignificanceService],
  imports: [],
  providers: [PullRequestReleaseSignificanceService],
})
export class PullRequestReleaseSignificanceModule {}
