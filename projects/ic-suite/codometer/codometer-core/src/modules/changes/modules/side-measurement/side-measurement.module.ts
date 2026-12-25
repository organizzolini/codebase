import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { MeasureModule } from "../../../measure/measure.module";
import { SourceScopeModule } from "../../../measure/modules/source-scope/source-scope.module";
import { DestinationsModule } from "../../../run/modules/destinations/destinations.module";
import { ReportModule } from "../../../run/modules/report/report.module";

import { SideMeasurementService } from "./side-measurement.service";

/**
 * Side measurement module: measures the projects of one side of a branch.
 */
@Module({
  controllers: [],
  exports: [SideMeasurementService],
  imports: [
    ConfigurationModule,
    DestinationsModule,
    MeasureModule,
    ReportModule,
    SourceScopeModule,
  ],
  providers: [SideMeasurementService],
})
export class SideMeasurementModule {}
