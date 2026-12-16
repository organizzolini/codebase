import { Module } from "@nestjs/common";

import { AspectEphemerisService } from "./aspect-ephemeris.service";

/**
 * Aspect ephemeris module: tODO: Document the aspectEphemeris service.
 */
@Module({
  controllers: [],
  exports: [AspectEphemerisService],
  imports: [],
  providers: [AspectEphemerisService],
})
export class AspectEphemerisModule {}
