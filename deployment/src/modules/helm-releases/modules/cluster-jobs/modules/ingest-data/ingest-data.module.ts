import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ClusterJobsModule } from "../../cluster-jobs.module";

import { IngestDataCommand } from "./ingest-data.command";

/** Provides the command that runs a project's command in the cluster. */
@Module({
  controllers: [],
  exports: [IngestDataCommand],
  imports: [ClusterJobsModule, LoggerModule, ProcessesModule],
  providers: [IngestDataCommand],
})
export class IngestDataModule {}
