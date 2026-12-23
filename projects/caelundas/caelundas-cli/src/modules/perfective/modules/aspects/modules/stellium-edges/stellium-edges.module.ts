import { Module } from "@nestjs/common";

import { BoundarySearchModule } from "../../../../../boundary-search/boundary-search.module";
import { EphemerisConstantsModule } from "../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";
import { AspectEdgesModule } from "../aspect-edges/aspect-edges.module";

import { StelliumEdgesService } from "./stellium-edges.service";

/**
 * Completes stelliums cut off at sweep window boundaries.
 */
@Module({
  controllers: [],
  exports: [StelliumEdgesService],
  imports: [AspectEdgesModule, BoundarySearchModule, EphemerisConstantsModule],
  providers: [StelliumEdgesService],
})
export class StelliumEdgesModule {}
