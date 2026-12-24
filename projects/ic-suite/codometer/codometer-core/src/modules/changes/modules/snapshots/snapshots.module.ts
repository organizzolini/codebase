import { Module } from "@nestjs/common";

import { SnapshotsService } from "./snapshots.service";

/**
 * Snapshots module: reads both sides of a branch through git.
 */
@Module({
  controllers: [],
  exports: [SnapshotsService],
  imports: [],
  providers: [SnapshotsService],
})
export class SnapshotsModule {}
