import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ClusterJobsModule } from "../../cluster-jobs.module";

import { CopyDataCommand } from "./copy-data.command";

/** Provides the command that copies between staging and production. */
@Module({
  controllers: [],
  exports: [CopyDataCommand],
  imports: [ClusterJobsModule, LoggerModule, ProcessesModule],
  providers: [CopyDataCommand],
})
export class CopyDataModule {}
