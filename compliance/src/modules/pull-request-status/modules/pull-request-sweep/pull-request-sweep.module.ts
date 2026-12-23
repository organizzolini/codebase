import { Module } from "@nestjs/common";

import { PullRequestBodyModule } from "../../../pull-request/modules/pull-request-body/pull-request-body.module";
import { PullRequestGithubModule } from "../../../pull-request/modules/pull-request-github/pull-request-github.module";
import { PullRequestMergeabilityModule } from "../pull-request-mergeability/pull-request-mergeability.module";

import { PullRequestSweepService } from "./pull-request-sweep.service";

/** Owns finding the issues that no pull request event could move. */
@Module({
  controllers: [],
  exports: [PullRequestSweepService],
  imports: [
    PullRequestBodyModule,
    PullRequestGithubModule,
    PullRequestMergeabilityModule,
  ],
  providers: [PullRequestSweepService],
})
export class PullRequestSweepModule {}
