import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { BoundarySearchModule } from "../../../boundary-search/boundary-search.module";
import { TwilightsModule } from "../../../perfective/modules/twilights/twilights.module";

import { TwilightsEdgesService } from "./twilights-edges.service";

/**
 * NestJS module providing TwilightsEdgesService, the edge finder `ProgressiveService` collects. Exports {@link TwilightsEdgesService}.
 */
@Module({
  controllers: [],
  exports: [TwilightsEdgesService],
  imports: [BoundarySearchModule, EphemerisModule, TwilightsModule],
  providers: [TwilightsEdgesService],
})
export class TwilightsEdgesModule {}
