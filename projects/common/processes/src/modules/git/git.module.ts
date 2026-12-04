import { Module } from "@nestjs/common";

import { ExecutionModule } from "../execution/execution.module";

import { GitService } from "./git.service";

/** Provides the service that runs `git` through the execution service. */
@Module({
  controllers: [],
  exports: [GitService],
  imports: [ExecutionModule],
  providers: [GitService],
})
export class GitModule {}
