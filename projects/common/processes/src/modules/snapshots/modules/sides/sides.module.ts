import { Module } from "@nestjs/common";

import { ExecutionModule } from "../../../execution/execution.module";

import { SidesService } from "./sides.service";

/**
 * Sides module: runs a command for each side of a branch at once.
 */
@Module({
  controllers: [],
  exports: [SidesService],
  imports: [ExecutionModule],
  providers: [SidesService],
})
export class SidesModule {}
