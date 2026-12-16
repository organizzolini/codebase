import { Module } from "@nestjs/common";

import { MathModule } from "../../../../../../../ephemeris/modules/math/math.module";
import { EclipseClassificationModule } from "../eclipse-classification/eclipse-classification.module";
import { EclipseEventModule } from "../eclipse-event/eclipse-event.module";
import { EclipseGeometryModule } from "../eclipse-geometry/eclipse-geometry.module";
import { EclipseTopocentricModule } from "../eclipse-topocentric/eclipse-topocentric.module";

import { EclipseCalculationService } from "./eclipse-calculation.service";

/**
 * Eclipse calculation module: computes eclipse phases and builds geocentric/topocentric eclipse events.
 */
@Module({
  controllers: [],
  exports: [EclipseCalculationService],
  imports: [
    EclipseClassificationModule,
    EclipseEventModule,
    EclipseGeometryModule,
    EclipseTopocentricModule,
    MathModule,
  ],
  providers: [EclipseCalculationService],
})
export class EclipseCalculationModule {}
