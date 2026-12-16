import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { AspectEphemerisService } from "./aspect-ephemeris.service";

/**
 * Aspect ephemeris module: provides the aspect calculations that read the ephemeris.
 */
@Module({
  controllers: [],
  exports: [AspectEphemerisService],
  imports: [EphemerisModule],
  providers: [AspectEphemerisService],
})
export class AspectEphemerisModule {}
