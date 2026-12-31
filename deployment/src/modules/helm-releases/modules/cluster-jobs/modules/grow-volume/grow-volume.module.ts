import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { ClusterJobsModule } from "../../cluster-jobs.module";

import { GrowVolumeCommand } from "./grow-volume.command";
import { GrowVolumeService } from "./grow-volume.service";

/** Provides the command that grows the shared Postgres volume. */
@Module({
  controllers: [],
  exports: [GrowVolumeCommand, GrowVolumeService],
  imports: [ClusterJobsModule, LoggerModule, ProcessesModule],
  providers: [GrowVolumeCommand, GrowVolumeService],
})
export class GrowVolumeModule {}
