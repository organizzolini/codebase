import { ConfigurationModule } from "@codometer/input";
import {
  ChangesModule,
  DeliveryModule,
  DocumentsModule,
  RenderConfigurationModule,
  RenderModule,
} from "@codometer/output";
import { Module } from "@nestjs/common";

import { ConfigurationListingModule } from "../discovery/modules/configuration-listing/configuration-listing.module";
import { MeasureModule } from "../measure/measure.module";

import { DestinationsModule } from "./modules/destinations/destinations.module";
import { ReportModule } from "./modules/report/report.module";
import { RunService } from "./run.service";

/**
 * Provides the whole run behind `codometer measure`, `changes` and
 * `configuration`: resolve the configuration, measure, then render and write
 * through the output layer.
 */
@Module({
  controllers: [],
  exports: [RunService],
  imports: [
    ChangesModule,
    ConfigurationListingModule,
    ConfigurationModule,
    DeliveryModule,
    DestinationsModule,
    DocumentsModule,
    MeasureModule,
    RenderConfigurationModule,
    RenderModule,
    ReportModule,
  ],
  providers: [RunService],
})
export class RunModule {}
