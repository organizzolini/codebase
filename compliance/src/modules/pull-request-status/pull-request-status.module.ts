import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { IssueModule } from "../issue/issue.module";
import { StepSummaryModule } from "../issue/modules/step-summary/step-summary.module";
import { PullRequestBodyModule } from "../pull-request/modules/pull-request-body/pull-request-body.module";
import { PullRequestContextModule } from "../pull-request/modules/pull-request-context/pull-request-context.module";
import { PullRequestModule } from "../pull-request/pull-request.module";

import { PullRequestMergeabilityModule } from "./modules/pull-request-mergeability/pull-request-mergeability.module";
import { PullRequestSweepModule } from "./modules/pull-request-sweep/pull-request-sweep.module";
import { PullRequestStatusCommand } from "./pull-request-status.command";

/** Owns moving the issues a pull request closes along with it. */
@Module({
  controllers: [],
  exports: [PullRequestStatusCommand],
  imports: [
    IssueModule,
    LoggerModule,
    PullRequestBodyModule,
    PullRequestContextModule,
    PullRequestModule,
    PullRequestMergeabilityModule,
    PullRequestSweepModule,
    StepSummaryModule,
  ],
  providers: [PullRequestStatusCommand],
})
export class PullRequestStatusModule {}
