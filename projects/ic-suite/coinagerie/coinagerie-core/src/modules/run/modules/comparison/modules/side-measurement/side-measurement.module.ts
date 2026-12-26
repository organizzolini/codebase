import { Module } from "@nestjs/common";

import { MeasurementModule } from "../../../measurement/measurement.module";

import { SideMeasurementService } from "./side-measurement.service";

/**
 * Side measurement module: measures one side of a branch.
 */
@Module({
  controllers: [],
  exports: [SideMeasurementService],
  imports: [MeasurementModule],
  providers: [SideMeasurementService],
})
export class SideMeasurementModule {}
