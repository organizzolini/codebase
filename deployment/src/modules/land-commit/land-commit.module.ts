import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { MainTipModule } from "../main-tip/main-tip.module";

import { LandCommitCommand } from "./land-commit.command";
import { LandCommitService } from "./land-commit.service";

/** Provides the command that lands a workflow's commit on the current `main`. */
@Module({
  controllers: [],
  exports: [LandCommitCommand, LandCommitService],
  imports: [LoggerModule, MainTipModule, ProcessesModule],
  providers: [LandCommitCommand, LandCommitService],
})
export class LandCommitModule {}
