import { Module } from "@nestjs/common";

import { ExecutionModule } from "../execution/execution.module";

import { LinksModule } from "./modules/links/links.module";
import { ScratchModule } from "./modules/scratch/scratch.module";
import { SnapshotsService } from "./snapshots.service";

/**
 * Snapshots module: reads both sides of a branch through git.
 */
@Module({
  controllers: [],
  exports: [SnapshotsService],
  imports: [ExecutionModule, LinksModule, ScratchModule],
  providers: [SnapshotsService],
})
export class SnapshotsModule {}
