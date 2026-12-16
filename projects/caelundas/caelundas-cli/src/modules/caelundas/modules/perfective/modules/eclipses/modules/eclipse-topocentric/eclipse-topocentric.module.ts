import { Module } from "@nestjs/common";

import { MathModule } from "../../../../../../../ephemeris/modules/math/math.module";
import { EclipseEventModule } from "../eclipse-event/eclipse-event.module";
import { EclipseGeometryModule } from "../eclipse-geometry/eclipse-geometry.module";

import { EclipseTopocentricService } from "./eclipse-topocentric.service";

/**
 * Eclipse topocentric module: computes eclipse events as one observer sees them: a solar eclipse while the topocentric Moon's disc overlaps the Sun's above the horizon, a lunar eclipse while the Moon is in Earth's penumbra and above the horizon.
 */
@Module({
  controllers: [],
  exports: [EclipseTopocentricService],
  imports: [EclipseEventModule, EclipseGeometryModule, MathModule],
  providers: [EclipseTopocentricService],
})
export class EclipseTopocentricModule {}
