import { Module } from "@nestjs/common";

import { AspectPhaseEmojiService } from "./aspect-phase-emoji.service";

/**
 * Aspect phase emoji module: tODO: Document the aspectPhaseEmoji service.
 */
@Module({
  controllers: [],
  exports: [AspectPhaseEmojiService],
  imports: [],
  providers: [AspectPhaseEmojiService],
})
export class AspectPhaseEmojiModule {}
