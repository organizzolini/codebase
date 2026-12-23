import { Module } from "@nestjs/common";

import { PullRequestBodyModule } from "../../../pull-request/modules/pull-request-body/pull-request-body.module";
import { PullRequestGithubModule } from "../../../pull-request/modules/pull-request-github/pull-request-github.module";

import { PullRequestSweepService } from "./pull-request-sweep.service";

/** Owns finding the pull requests whose events may have run nothing. */
@Module({
  controllers: [],
  exports: [PullRequestSweepService],
  imports: [PullRequestBodyModule, PullRequestGithubModule],
  providers: [PullRequestSweepService],
})
export class PullRequestSweepModule {}
