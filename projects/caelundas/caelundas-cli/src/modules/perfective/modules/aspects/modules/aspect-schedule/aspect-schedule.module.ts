import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisModule } from "../../../../../ephemeris/ephemeris.module";
import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { MathModule } from "../../../../../ephemeris/modules/math/math.module";

import { AspectScheduleService } from "./aspect-schedule.service";

/**
 * Decides which body pairs a sweep checks for aspects at each minute.
 */
@Module({
  controllers: [],
  exports: [AspectScheduleService],
  imports: [
    BoundarySearchModule,
    EphemerisConstantsModule,
    EphemerisModule,
    MathModule,
  ],
  providers: [AspectScheduleService],
})
export class AspectScheduleModule {}
