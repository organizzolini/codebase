import { Module } from "@nestjs/common";

import { GithubCliModule } from "../../../github-cli/github-cli.module";

import { PullRequestContextService } from "./pull-request-context.service";

/** Provides the pull-request context. */
@Module({
  controllers: [],
  exports: [PullRequestContextService],
  imports: [GithubCliModule],
  providers: [PullRequestContextService],
})
export class PullRequestContextModule {}
