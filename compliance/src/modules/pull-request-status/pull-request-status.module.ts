import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { IssueModule } from "../issue/issue.module";
import { PullRequestBodyModule } from "../pull-request/modules/pull-request-body/pull-request-body.module";
import { PullRequestContextModule } from "../pull-request/modules/pull-request-context/pull-request-context.module";
import { PullRequestModule } from "../pull-request/pull-request.module";

import { PullRequestReadinessModule } from "./modules/pull-request-readiness/pull-request-readiness.module";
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
    PullRequestReadinessModule,
  ],
  providers: [PullRequestStatusCommand],
})
export class PullRequestStatusModule {}
