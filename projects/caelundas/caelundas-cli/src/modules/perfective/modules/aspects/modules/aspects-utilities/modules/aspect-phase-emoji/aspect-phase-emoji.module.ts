import { Module } from "@nestjs/common";

import { EphemerisConstantsModule } from "../../../../../../../ephemeris/modules/ephemeris-constants/ephemeris-constants.module";

import { AspectPhaseEmojiService } from "./aspect-phase-emoji.service";

/**
 * Aspect phase emoji module: provides the event formatting behind a phase's emoji.
 */
@Module({
  controllers: [],
  exports: [AspectPhaseEmojiService],
  imports: [EphemerisConstantsModule],
  providers: [AspectPhaseEmojiService],
})
export class AspectPhaseEmojiModule {}
