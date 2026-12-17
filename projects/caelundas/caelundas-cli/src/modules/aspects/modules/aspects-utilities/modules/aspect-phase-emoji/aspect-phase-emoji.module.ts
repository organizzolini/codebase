import { Module } from "@nestjs/common";

import { AspectPhaseEmojiService } from "./aspect-phase-emoji.service";

/**
 * Aspect phase emoji module: provides the event formatting behind a phase's emoji.
 */
@Module({
  controllers: [],
  exports: [AspectPhaseEmojiService],
  imports: [],
  providers: [AspectPhaseEmojiService],
})
export class AspectPhaseEmojiModule {}
