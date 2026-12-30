import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { CallidescopeModule } from "../../../callidescope/callidescope.module";

import { SideMeasurementService } from "./side-measurement.service";

/**
 * Side measurement module: measures one side of a branch.
 */
@Module({
  controllers: [],
  exports: [SideMeasurementService],
  imports: [CallidescopeModule, ConfigurationModule],
  providers: [SideMeasurementService],
})
export class SideMeasurementModule {}
