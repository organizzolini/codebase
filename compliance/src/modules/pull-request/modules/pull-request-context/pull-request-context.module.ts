import { Module } from "@nestjs/common";

import { PullRequestGithubModule } from "../pull-request-github/pull-request-github.module";

import { PullRequestContextService } from "./pull-request-context.service";

/** Provides the pull-request context. */
@Module({
  controllers: [],
  exports: [PullRequestContextService],
  imports: [PullRequestGithubModule],
  providers: [PullRequestContextService],
})
export class PullRequestContextModule {}
