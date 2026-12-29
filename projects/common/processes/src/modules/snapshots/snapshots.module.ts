import { Module } from "@nestjs/common";

import { ExecutionModule } from "../execution/execution.module";

import { SnapshotsService } from "./snapshots.service";

/**
 * Snapshots module: reads both sides of a branch through git.
 */
@Module({
  controllers: [],
  exports: [SnapshotsService],
  imports: [ExecutionModule],
  providers: [SnapshotsService],
})
export class SnapshotsModule {}
