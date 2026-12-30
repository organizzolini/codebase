import { Module } from "@nestjs/common";

import { ExecutionModule } from "../../../execution/execution.module";
import { ScratchModule } from "../scratch/scratch.module";

import { SidesService } from "./sides.service";

/**
 * Sides module: runs a script for each side of a branch at once.
 */
@Module({
  controllers: [],
  exports: [SidesService],
  imports: [ExecutionModule, ScratchModule],
  providers: [SidesService],
})
export class SidesModule {}
