import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { EphemerisCoordinateModule } from "../../../../../ephemeris/modules/ephemeris-coordinate/ephemeris-coordinate.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";
import { ProgressiveUtilitiesModule } from "../../../../../progressive-utilities/progressive-utilities.module";
import { AspectEventFormattingModule } from "../aspects-utilities/modules/aspect-event-formatting/aspect-event-formatting.module";
import { ProgressiveAspectModule } from "../aspects-utilities/modules/progressive-aspect/progressive-aspect.module";

import { DeclinationAspectsService } from "./declination-aspects.service";

/**
 * Detects the parallels and contraparallels of declination. Exports
 * {@link DeclinationAspectsService}.
 */
@Module({
  controllers: [],
  exports: [DeclinationAspectsService],
  imports: [
    AspectEventFormattingModule,
    EphemerisConstantsModule,
    EphemerisCoordinateModule,
    EphemerisModule,
    LoggerModule,
    MathModule,
    ProgressiveAspectModule,
    ProgressiveUtilitiesModule,
  ],
  providers: [DeclinationAspectsService],
})
export class DeclinationAspectsModule {}
