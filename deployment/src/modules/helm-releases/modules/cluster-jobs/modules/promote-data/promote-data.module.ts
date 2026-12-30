import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ClusterJobsModule } from "../../cluster-jobs.module";

import { PromoteDataCommand } from "./promote-data.command";

/** Provides the command that copies staging onto production. */
@Module({
  controllers: [],
  exports: [PromoteDataCommand],
  imports: [ClusterJobsModule, LoggerModule, ProcessesModule],
  providers: [PromoteDataCommand],
})
export class PromoteDataModule {}
