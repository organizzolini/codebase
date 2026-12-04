import { Module } from "@nestjs/common";

import { ExecutionModule } from "../execution/execution.module";

import { GithubService } from "./github.service";

/** Provides the service that runs `gh` through the execution service. */
@Module({
  controllers: [],
  exports: [GithubService],
  imports: [ExecutionModule],
  providers: [GithubService],
})
export class GithubModule {}
