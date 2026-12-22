import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { PullRequestGithubModule } from "../../../pull-request/modules/pull-request-github/pull-request-github.module";

import { PullRequestReadinessService } from "./pull-request-readiness.service";

/** Owns the decision of which status a pull request has earned. */
@Module({
  controllers: [],
  exports: [PullRequestReadinessService],
  imports: [ProcessesModule, PullRequestGithubModule],
  providers: [PullRequestReadinessService],
})
export class PullRequestReadinessModule {}
