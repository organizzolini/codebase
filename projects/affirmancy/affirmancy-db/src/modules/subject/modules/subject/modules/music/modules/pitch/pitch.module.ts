import { Module } from "@nestjs/common";

import { PitchService } from "./pitch.service";

/** Provides the service that builds the 128 MIDI pitches for seeding. */
@Module({
  controllers: [],
  exports: [PitchService],
  imports: [],
  providers: [PitchService],
})
export class PitchModule {}
