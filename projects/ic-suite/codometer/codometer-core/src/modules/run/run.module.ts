import { ConfigurationModule } from "@codometer/input";
import {
  DeliveryModule,
  DocumentsModule,
  RenderConfigurationModule,
  RenderModule,
} from "@codometer/output";
import { Module } from "@nestjs/common";

import { MeasureModule } from "../measure/measure.module";
import { SourceScopeModule } from "../measure/modules/source-scope/source-scope.module";

import { ConfigurationListingModule } from "./modules/configuration-listing/configuration-listing.module";
import { DestinationsModule } from "./modules/destinations/destinations.module";
import { ReportModule } from "./modules/report/report.module";
import { RunService } from "./run.service";

/**
 * Provides the whole run behind `codometer measure`, `compare` and
 * `configuration`: resolve the configuration, measure, then render and write
 * through the output layer.
 */
@Module({
  controllers: [],
  exports: [RunService],
  imports: [
    ConfigurationListingModule,
    ConfigurationModule,
    DeliveryModule,
    DestinationsModule,
    DocumentsModule,
    MeasureModule,
    RenderConfigurationModule,
    RenderModule,
    ReportModule,
    SourceScopeModule,
  ],
  providers: [RunService],
})
export class RunModule {}
