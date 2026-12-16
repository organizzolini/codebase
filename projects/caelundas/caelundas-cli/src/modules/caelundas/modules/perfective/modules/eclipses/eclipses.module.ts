import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";
import { BoundarySearchModule } from "../../../boundary-search/boundary-search.module";
import { ProgressiveUtilitiesModule } from "../../../progressive-utilities/progressive-utilities.module";

import { EclipsesService } from "./eclipses.service";
import { EclipseCalculationModule } from "./modules/eclipse-calculation/eclipse-calculation.module";
import { EclipseEventModule } from "./modules/eclipse-event/eclipse-event.module";
import { EclipseGeometryModule } from "./modules/eclipse-geometry/eclipse-geometry.module";

/**
 * NestJS module for solar and lunar eclipse event detection.
 * Exports {@link EclipsesService} which identifies eclipse phases (beginning, maximum, ending)
 * in both geocentric and topocentric reference frames.
 */
@Module({
  controllers: [],
  exports: [EclipseCalculationModule, EclipseGeometryModule, EclipsesService],
  imports: [
    BoundarySearchModule,
    EphemerisModule,
    MathModule,
    ProgressiveUtilitiesModule,
    EclipseEventModule,
    EclipseGeometryModule,
    EclipseCalculationModule,
  ],
  providers: [EclipsesService],
})
export class EclipsesModule {}
