import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";
import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";

import { RetrogradesService } from "./retrogrades.service";

/**
 * NestJS module for planetary retrograde event detection.
 * Exports {@link RetrogradesService} which identifies when planets reverse apparent direction,
 * and the retrograde and direct periods between.
 */
@Module({
  controllers: [],
  exports: [RetrogradesService],
  imports: [
    BoundarySearchModule,
    EphemerisModule,
    MathModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [RetrogradesService],
})
export class RetrogradesModule {}
