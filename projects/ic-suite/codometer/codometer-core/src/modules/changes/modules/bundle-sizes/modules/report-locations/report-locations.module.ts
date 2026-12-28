import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { DestinationsModule } from "../../../../../run/modules/destinations/destinations.module";

import { ReportLocationsService } from "./report-locations.service";

/**
 * NestJS module that finds the reports builds left.
 */
@Module({
  controllers: [],
  exports: [ReportLocationsService],
  imports: [ConfigurationModule, DestinationsModule],
  providers: [ReportLocationsService],
})
export class ReportLocationsModule {}
