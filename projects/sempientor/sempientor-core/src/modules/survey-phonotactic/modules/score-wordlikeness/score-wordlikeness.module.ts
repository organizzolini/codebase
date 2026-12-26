import { Module } from "@nestjs/common";

import { TranscriptionsModule } from "../learn-phonotactics/modules/transcriptions/transcriptions.module";

import { ScoreWordlikenessService } from "./score-wordlikeness.service";

/**
 * Registers the model loader, which reads the learned phonotactic probabilities,
 * so it needs only the database.
 */
@Module({
  controllers: [],
  exports: [ScoreWordlikenessService],
  imports: [TranscriptionsModule],
  providers: [ScoreWordlikenessService],
})
export class ScoreWordlikenessModule {}
