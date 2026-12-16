import { Module } from "@nestjs/common";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { CompoundPhaseService } from "./compound-phase.service";

/**
 * Compound phase module: provides the aspect calculations behind a compound's phase.
 */
@Module({
  controllers: [],
  exports: [CompoundPhaseService],
  imports: [EphemerisModule],
  providers: [CompoundPhaseService],
})
export class CompoundPhaseModule {}
