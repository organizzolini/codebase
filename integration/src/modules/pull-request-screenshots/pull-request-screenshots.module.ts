import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { PullRequestScreenshotsCommand } from "./pull-request-screenshots.command";
import { PullRequestScreenshotsService } from "./pull-request-screenshots.service";

/** Provides the command that posts and checks a pull request's screenshots. */
@Module({
  controllers: [],
  exports: [PullRequestScreenshotsCommand, PullRequestScreenshotsService],
  imports: [LoggerModule, ProcessesModule],
  providers: [PullRequestScreenshotsCommand, PullRequestScreenshotsService],
})
export class PullRequestScreenshotsModule {}
