import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { GithubCliModule } from "../../../github-cli/github-cli.module";

import { PullRequestMergeabilityService } from "./pull-request-mergeability.service";

/** Owns the decision of which status a pull request has earned. */
@Module({
  controllers: [],
  exports: [PullRequestMergeabilityService],
  imports: [ProcessesModule, GithubCliModule],
  providers: [PullRequestMergeabilityService],
})
export class PullRequestMergeabilityModule {}
