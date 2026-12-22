import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { PullRequestGithubModule } from "../../../pull-request/modules/pull-request-github/pull-request-github.module";

import { PullRequestMergeabilityService } from "./pull-request-mergeability.service";

/** Owns the decision of which status a pull request has earned. */
@Module({
  controllers: [],
  exports: [PullRequestMergeabilityService],
  imports: [ProcessesModule, PullRequestGithubModule],
  providers: [PullRequestMergeabilityService],
})
export class PullRequestMergeabilityModule {}
