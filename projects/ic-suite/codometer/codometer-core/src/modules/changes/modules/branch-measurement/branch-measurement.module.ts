import { Module } from "@nestjs/common";

import { SidesModule } from "@codebase/processes";

import { BranchMeasurementService } from "./branch-measurement.service";

/**
 * Branch measurement module: measures both sides of a branch at once.
 */
@Module({
  controllers: [],
  exports: [BranchMeasurementService],
  imports: [SidesModule],
  providers: [BranchMeasurementService],
})
export class BranchMeasurementModule {}
