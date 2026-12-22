import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { PullRequestBodyModule } from "../pull-request/modules/pull-request-body/pull-request-body.module";
import { PullRequestContextModule } from "../pull-request/modules/pull-request-context/pull-request-context.module";
import { PullRequestModule } from "../pull-request/pull-request.module";

import { IssueStatusModule } from "./modules/issue-status/issue-status.module";
import { ProjectCardModule } from "./modules/project-card/project-card.module";
import { PullRequestReadinessModule } from "./modules/pull-request-readiness/pull-request-readiness.module";
import { PullRequestStatusCommand } from "./pull-request-status.command";

/** Owns moving the board status with a pull request. */
@Module({
  controllers: [],
  exports: [PullRequestStatusCommand],
  imports: [
    IssueStatusModule,
    LoggerModule,
    ProjectCardModule,
    PullRequestBodyModule,
    PullRequestContextModule,
    PullRequestModule,
    PullRequestReadinessModule,
  ],
  providers: [PullRequestStatusCommand],
})
export class PullRequestStatusModule {}
