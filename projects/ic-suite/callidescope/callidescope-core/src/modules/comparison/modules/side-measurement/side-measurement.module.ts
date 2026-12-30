import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { ProjectMovesModule } from "@codebase/processes";

import { CallidescopeModule } from "../../../callidescope/callidescope.module";

import { SideMeasurementService } from "./side-measurement.service";

/**
 * Side measurement module: measures one side of a branch.
 */
@Module({
  controllers: [],
  exports: [SideMeasurementService],
  imports: [CallidescopeModule, ConfigurationModule, ProjectMovesModule],
  providers: [SideMeasurementService],
})
export class SideMeasurementModule {}
