import { Module } from "@nestjs/common";

import { EphemerisConstantsService } from "./ephemeris-constants.service";

/**
 * Ephemeris constants module: body and calculated point constant lookups and classification predicates for Swiss Ephemeris.
 */
@Module({
  controllers: [],
  exports: [EphemerisConstantsService],
  imports: [],
  providers: [EphemerisConstantsService],
})
export class EphemerisConstantsModule {}
